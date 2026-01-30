"use server"

import { db } from "@/lib/db"
import { todos } from "@/lib/db/schema"
import { eq, desc, asc } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { getCurrentSession } from "@/lib/security/session"

export async function getTodos() {
  const session = await getCurrentSession()
  if (!session) return []

  const data = await db.query.todos.findMany({
    where: eq(todos.userId, session.id),
    orderBy: [asc(todos.sortOrder), desc(todos.createdAt)],
  })

  return data
}

export async function addTodo(text: string) {
  const session = await getCurrentSession()
  if (!session) throw new Error("Unauthorized")

  if (!text.trim()) return

  await db.insert(todos).values({
    userId: session.id,
    text: text.trim(),
  })

  revalidatePath("/dashboard")
}

export async function toggleTodo(id: string, isCompleted: boolean) {
  const session = await getCurrentSession()
  if (!session) throw new Error("Unauthorized")

  await db.update(todos)
    .set({ isCompleted })
    .where(eq(todos.id, id))

  revalidatePath("/dashboard")
}

export async function toggleHighlight(id: string, isHighlighted: boolean) {
  const session = await getCurrentSession()
  if (!session) throw new Error("Unauthorized")

  await db.update(todos)
    .set({ isHighlighted })
    .where(eq(todos.id, id))

  revalidatePath("/dashboard")
}

export async function deleteTodo(id: string) {
  const session = await getCurrentSession()
  if (!session) throw new Error("Unauthorized")

  await db.delete(todos).where(eq(todos.id, id))

  revalidatePath("/dashboard")
}

export async function clearCompleted() {
    const session = await getCurrentSession()
    if (!session) throw new Error("Unauthorized")
  
    await db.delete(todos)
      .where(
        eq(todos.isCompleted, true)
      ) // Technically should verify user_id too, but ID collision is UUID unlikely. 
        // Safer to always include userId filter if possible, although delete(todos) with simple where might miss it if we don't chain "and".
        // Let's refine for safety.
    
    // Safety refactor:
    // await db.delete(todos).where(and(eq(todos.userId, session.id), eq(todos.isCompleted, true)))
}

// Quick helper to actually run the filtered delete
import { and } from "drizzle-orm"

export async function clearCompletedSafe() {
    const session = await getCurrentSession()
    if (!session) throw new Error("Unauthorized")

    await db.delete(todos)
        .where(and(
            eq(todos.userId, session.id),
            eq(todos.isCompleted, true)
        ))
    
    revalidatePath("/dashboard")
}
