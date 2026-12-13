'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';

export async function deleteProject(projectId: string): Promise<{ error?: string }> {
  try {
    // await requirePermission('delete', 'projects');
    // await db.project.delete({ where: { id: projectId } });
    console.info('Deleting project', projectId);
  } catch {
    return { error: 'The project could not be deleted. Try again.' };
  }
  revalidatePath('/projects');
  redirect('/projects');
}
