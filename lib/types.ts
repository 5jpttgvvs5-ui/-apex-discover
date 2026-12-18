export type Requirement = { id: string; label: string; required: boolean };
export type Opportunity = {
  id: string; title: string; organization: string; category: string; funding: string;
  country: string; age_min: number | null; age_max: number | null; deadline: string | null;
  summary: string; description: string; official_url: string; image_url: string | null;
  requirements: Requirement[]; status: 'draft' | 'published'; created_at?: string;
};
