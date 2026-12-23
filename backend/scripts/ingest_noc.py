import os
import time
import pandas as pd
import psycopg2
from pgvector.psycopg2 import register_vector
from google.genai import types
from google import genai
from dotenv import load_dotenv

load_dotenv()

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

ALBERTA_REGULATORS = {
    "21300": "Regulated in Alberta by APEGA (Association of Professional Engineers and Geoscientists of Alberta). Requires P.Eng. licensing.",
    "21301": "Regulated in Alberta by APEGA. Requires P.Eng. licensing and academic credential assessment.",
    "21310": "Regulated in Alberta by APEGA. Requires P.Eng. licensing.",
    "21232": "Non-regulated profession in Alberta (Software Developers). Eligible for AAIP Accelerated Tech Pathway.",
    "21231": "Non-regulated profession in Alberta (Software Engineers & Designers), though using the protected title 'Engineer' requires APEGA registration.",
    "31301": "Regulated in Alberta by CRNA (College of Registered Nurses of Alberta). Requires NNAS assessment and NCLEX-RN.",
    "11100": "Regulated in Alberta by CPA Alberta (Chartered Professional Accountants of Alberta)."
}

def get_embedding(text: str) -> list[float]:
    response = client.models.embed_content(
        model="gemini-embedding-001",
        contents=text,
        config=types.EmbedContentConfig(output_dimensionality=768),
    )
    return response.embeddings[0].values

def find_col(df: pd.DataFrame, keyword: str) -> str:
    for col in df.columns:
        if keyword.lower() in col.lower():
            return col
    raise KeyError(f"Could not find column matching '{keyword}' in {list(df.columns)}")

def ingest_data():
    data_dir = os.path.join(os.path.dirname(__file__), "../data")
    struct_path = os.path.join(data_dir, "noc_2021_version_1.0_-_classification_structure.csv")
    elem_path = os.path.join(data_dir, "noc_2021_version_1.0_-_elements.csv")

    df_struct = pd.read_csv(struct_path, dtype=str, encoding="utf-8-sig").fillna("")
    df_elem = pd.read_csv(elem_path, dtype=str, encoding="utf-8-sig").fillna("")

    print("Structure CSV columns:", list(df_struct.columns))
    print("Elements CSV columns:", list(df_elem.columns))

    code_col = find_col(df_struct, "code")
    title_col = find_col(df_struct, "title")
    def_col = find_col(df_struct, "definition")

    # Filter only 5-digit unit groups
    df_struct[code_col] = df_struct[code_col].str.strip()
    df_struct = df_struct[df_struct[code_col].str.len() == 5].copy()
    print(f"Found {len(df_struct)} 5-digit NOC occupations to process...")

    # Group Main Duties and Employment Requirements by NOC Code from elements CSV
    duties_map = {}
    reqs_map = {}
    try:
        elem_code_col = find_col(df_elem, "code")
        elem_type_col = find_col(df_elem, "element type")
        elem_desc_col = find_col(df_elem, "description")

        for code, group in df_elem.groupby(elem_code_col):
            duties = group[group[elem_type_col].str.contains("Main duties", case=False, na=False)][elem_desc_col].tolist()
            reqs = group[group[elem_type_col].str.contains("Employment requirements", case=False, na=False)][elem_desc_col].tolist()
            duties_map[code.strip()] = "\n".join(duties)
            reqs_map[code.strip()] = "\n".join(reqs)
    except Exception as e:
        print(f"Warning: Skipping elements merge ({e})")

    conn = psycopg2.connect(os.getenv("DATABASE_URL"))
    register_vector(conn)
    cur = conn.cursor()

    for idx, row in df_struct.iterrows():
        noc_code = row[code_col]
        teer_level = noc_code[1]
        title = row[title_col].strip()
        definition = row[def_col].strip()
        main_duties = duties_map.get(noc_code, "")
        emp_reqs = reqs_map.get(noc_code, "")

        combined_text = f"NOC {noc_code} (TEER {teer_level}): {title}. {definition}. Duties: {main_duties[:1500]}"
        alberta_note = ALBERTA_REGULATORS.get(
            noc_code,
            "Generally non-regulated in Alberta, though specific employers may require certifications."
        )

        try:
            embedding = get_embedding(combined_text)
            cur.execute(
                """
                INSERT INTO noc_occupations (noc_code, teer_level, title, description, main_duties, employment_requirements, alberta_licensing_notes, embedding)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                ON CONFLICT (noc_code) DO UPDATE SET
                    title = EXCLUDED.title,
                    description = EXCLUDED.description,
                    main_duties = EXCLUDED.main_duties,
                    employment_requirements = EXCLUDED.employment_requirements,
                    alberta_licensing_notes = EXCLUDED.alberta_licensing_notes,
                    embedding = EXCLUDED.embedding;
                """,
                (noc_code, teer_level, title, definition, main_duties, emp_reqs, alberta_note, embedding)
            )
            conn.commit()
            print(f"[{idx}] Inserted NOC {noc_code} - {title}")
            time.sleep(0.1)
        except Exception as e:
            print(f"Error on NOC {noc_code}: {e}")
            conn.rollback()

    cur.close()
    conn.close()
    print("NOC ingestion complete!")

if __name__ == "__main__":
    ingest_data()
