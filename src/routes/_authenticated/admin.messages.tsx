import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Reply, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { Button } from "@/components/ui/button";
import { adminDeleteMessage } from "@/lib/admin.functions";
import { adminMessagesQuery } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/admin/messages")({
  loader: ({ context }) => context.queryClient.ensureQueryData(adminMessagesQuery),
  component: Messages,
});

function Messages() {
  const { data: messages } = useSuspenseQuery(adminMessagesQuery);
  const queryClient = useQueryClient();
  const remove = useServerFn(adminDeleteMessage);
  const mutation = useMutation({
    mutationFn: remove,
    onSuccess: async () => {
      await queryClient.invalidateQueries();
      toast.success("Message deleted");
    },
    onError: () => toast.error("The message could not be deleted"),
  });
  return (
    <>
      <AdminHeader
        title="Messages"
        description="Everything sent through the contact form, newest first."
      />
      {messages.length === 0 ? (
        <p className="rounded-sm border border-dashed border-input p-8 text-center text-sm text-muted-foreground">
          No messages yet.
        </p>
      ) : (
        <ul className="space-y-4">
          {messages.map((m) => (
            <li key={m.id} className="rounded-sm border border-border bg-card p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <h2 className="break-words font-semibold">{m.subject}</h2>
                  <p className="mt-1 break-words text-sm text-muted-foreground">
                    {m.name} · {m.email} · {new Date(m.created_at).toLocaleString()}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button asChild variant="outline" size="sm">
                    <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`}>
                      <Reply /> Reply
                    </a>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={mutation.isPending}
                    aria-label={`Delete message from ${m.name}`}
                    onClick={() => mutation.mutate({ data: { id: m.id } })}
                  >
                    <Trash2 /> Delete
                  </Button>
                </div>
              </div>
              <p className="mt-4 whitespace-pre-line break-words text-sm leading-relaxed">
                {m.message}
              </p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
