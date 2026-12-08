"use client"

import AccountProfile from '@/components/AccountProfile'
import { useAuth } from '@clerk/nextjs'
import { useEffect } from 'react';

export default function AccountPage() {
  const { getToken, isSignedIn } = useAuth();

  const fetchData = async () => {
    const token = await getToken()

    let options = { method: 'GET', headers: { Authorization: `Bearer ${token}` } };

    const response = await fetch("/api/account", options)
    try {
      if (!response.ok) {
        const data = await response.json()
        console.log(data)
        return data
      }

    } catch (error) {
      console.log(error)
    }
  }

  useEffect(() => {
    fetchData()
      .then(res => console.log(res))
      .catch(err => console.log(err))
  }, [])

  return (
    <section className="flex flex-col w-full items-center py-16 px-8">
      <header className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Your details</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Account settings</h1>
        <p className="mt-3 text-muted-foreground">Manage your profile and account preferences.</p>
      </header>
      <div className="overflow-hidden rounded-2xl border bg-card p-2 sm:p-4">
        <AccountProfile />
      </div>
    </section>
  )
}