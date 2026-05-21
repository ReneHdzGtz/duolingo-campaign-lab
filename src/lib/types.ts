export interface CampaignInput {
  markets: string[]
  platform: string
  contentType: string
  culturalMoment: string
  tone: string
}

export interface DecisionMatrix {
  authenticity: number
  velocity: number
  cac_potential: number
  cultural_relevance: number
  reputational_risk: 'LOW' | 'MEDIUM' | 'HIGH'
  ownership: 'AGENCY' | 'CO-CREATION' | 'DUOLINGO TEAM'
}

export interface Campaign {
  campaign_name: string
  tagline: string
  concept: string
  target_market: string[]
  primary_platform: string
  content_format: string
  execution_steps: string[]
  hooks: string[]
  decision_matrix: DecisionMatrix
  red_flags: string[]
  duo_quote: string
}

export interface CampaignResponse {
  campaign: Campaign
  isDemo: boolean
}
