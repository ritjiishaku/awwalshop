import { redirect } from 'next/navigation'

export default function AdminCollectionsRedirect() {
  redirect('/admin?tab=collections')
}
