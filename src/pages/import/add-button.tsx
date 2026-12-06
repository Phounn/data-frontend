"use client"

import { useState } from "react"
import { CheckIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  importProductAction,
  type ImportResult,
} from "@/lib/actions"
import type { ImportableProduct } from "@/lib/types"

export function AddButton({
  product,
  alreadyImported,
}: {
  product: ImportableProduct
  alreadyImported: boolean
}) {
  const [imported, setImported] = useState(alreadyImported)
  const [pending, setPending] = useState(false)

  if (imported) {
    return (
      <Button size="sm" variant="secondary" disabled>
        <CheckIcon /> Added
      </Button>
    )
  }

  async function onAdd() {
    setPending(true)
    const result: ImportResult = await importProductAction(product)
    setPending(false)
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    setImported(true)
    toast.success("Product imported")
  }

  return (
    <Button size="sm" onClick={onAdd} disabled={pending}>
      <PlusIcon /> {pending ? "Adding..." : "Add"}
    </Button>
  )
}
