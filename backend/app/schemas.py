from pydantic import BaseModel, Field
from typing import List, Optional

class NocCandidate(BaseModel):
    noc_code: str
    teer_level: str
    title: str
    description: str
    main_duties: str
    employment_requirements: str
    alberta_licensing_notes: str
    similarity_score: float

class DutyAnalysis(BaseModel):
    duty: str = Field(description="Official NOC main duty")
    matched: bool = Field(description="True if the candidate's resume demonstrates this duty")
    evidence: str = Field(description="Quote or summary from resume if matched, or 'Missing from resume'")

class NocMatchReport(BaseModel):
    noc_code: str = Field(description="5-digit NOC 2021 code")
    teer_level: str = Field(description="TEER category (0-5)")
    title: str = Field(description="Official NOC occupation title")
    match_percentage: int = Field(description="Realistic alignment score from 0 to 100")
    express_entry_eligible: bool = Field(description="True if TEER is 0, 1, 2, or 3")
    alberta_regulatory_summary: str = Field(description="Provincial licensing or AAIP pathway notes for Alberta")
    duty_breakdown: List[DutyAnalysis] = Field(description="Comparison against official NOC main duties")
    missing_keywords: List[str] = Field(description="Important Canadian NOC terms/skills missing from the resume")
    suggested_bullet_rewrites: List[str] = Field(description="2-3 stronger resume bullet points aligned with Canadian NOC standards")

class AnalysisResponse(BaseModel):
    extracted_candidate_summary: str
    top_matches: List[NocMatchReport]
