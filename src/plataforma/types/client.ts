export interface Client {
  id: string
  name: string
  contactName: string
  email: string
  phone: string
  rfc: string
  city: string
  state: string
  notes: string
  logoUrl: string
  createdBy: string | null
  createdAt: string
}

export interface ClientInput {
  name: string
  contactName?: string
  email?: string
  phone?: string
  rfc?: string
  city?: string
  state?: string
  notes?: string
  logoUrl?: string
}
