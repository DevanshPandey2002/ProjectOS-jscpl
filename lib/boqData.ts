export type BoqRow = {
  lot: string;
  dprNo: string | number | null;
  block: string;
  schemeName: string;
  schemeId: string | null;
  itemCode: string;
  itemDescription: string;
  unit: string;
  rate: number | string | null;
  category: string | null;
  part: string | null;
  approvedQty: number;
};

export async function loadBoqData(): Promise<BoqRow[]> {
  const response = await fetch('/api/boq', { cache: 'no-store' });
  if (response.status === 401) {
    window.location.assign('/login');
    throw new Error('Sign in to view BOQ data.');
  }
  if (!response.ok) throw new Error('Unable to load BOQ data.');

  return response.json();
}
