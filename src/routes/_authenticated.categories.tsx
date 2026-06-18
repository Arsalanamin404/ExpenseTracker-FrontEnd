import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Plus, Pencil, Trash2, Tag } from "lucide-react";
import { toast } from "sonner";

import { categoriesApi, type Category } from "@/lib/api";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CategoryDialog } from "@/components/category-dialog";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export const Route = createFileRoute("/_authenticated/categories")({
  component: CategoriesPage,
});

function CategoriesPage() {
  const queryClient = useQueryClient();

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [toDelete, setToDelete] = useState<Category | null>(null);

  const listQ = useQuery({
    queryKey: ["categories"],
    queryFn: () => categoriesApi.list(),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => categoriesApi.delete(id),
    onSuccess: () => {
      toast.success("Category deleted successfully");

      queryClient.invalidateQueries({
        queryKey: ["categories"],
      });
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const items = listQ.data?.content ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Categories</h1>

          <p className="text-sm text-muted-foreground mt-1">
            Organize your expenses with custom categories
          </p>
        </div>

        <Button
          onClick={() => {
            setEditing(null);
            setOpen(true);
          }}
        >
          <Plus className="size-4 mr-1" />
          New Category
        </Button>
      </div>

      {listQ.isLoading ? (
        <p className="text-sm text-muted-foreground">Loading categories...</p>
      ) : items.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <div className="size-12 rounded-xl bg-accent flex items-center justify-center mx-auto">
              <Tag className="size-6 text-primary" />
            </div>

            <h3 className="mt-4 font-semibold">No categories found</h3>

            <p className="text-sm text-muted-foreground mt-1">Create your first category.</p>

            <Button
              className="mt-6"
              onClick={() => {
                setEditing(null);
                setOpen(true);
              }}
            >
              <Plus className="size-4 mr-1" />
              New Category
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((category) => (
            <Card key={category.id} className="group">
              <CardHeader className="flex-row items-center justify-between gap-2 pb-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="size-9 rounded-lg flex items-center justify-center text-white shrink-0"
                    style={{
                      background: "var(--gradient-brand)",
                    }}
                  >
                    <Tag className="size-4" />
                  </div>

                  <CardTitle className="text-base truncate">{category.name}</CardTitle>
                </div>

                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => {
                      setEditing(category);
                      setOpen(true);
                    }}
                  >
                    <Pencil className="size-4" />
                  </Button>

                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => {
                      setToDelete(category);
                    }}
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </div>
              </CardHeader>
            </Card>
          ))}
        </div>
      )}

      <CategoryDialog open={open} onOpenChange={setOpen} category={editing} />

      <AlertDialog
        open={!!toDelete}
        onOpenChange={(open) => {
          if (!open) {
            setToDelete(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete category?</AlertDialogTitle>

            <AlertDialogDescription>
              "{toDelete?.name}" will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>

            <AlertDialogAction
              className="bg-destructive text-destructive-foreground"
              onClick={() => {
                if (!toDelete) return;

                deleteMutation.mutate(toDelete.id);

                setToDelete(null);
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
