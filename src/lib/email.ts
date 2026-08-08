import { v4 as uuid } from "uuid";
import type { AppDatabase } from "@/db";
import { emailOutbox } from "@/db/schema";

export function queueEmail(
  db: AppDatabase,
  input: {
    to: string;
    subject: string;
    body: string;
    meta?: Record<string, unknown>;
  }
) {
  db.insert(emailOutbox)
    .values({
      id: uuid(),
      toAddress: input.to,
      subject: input.subject,
      body: input.body,
      status: "sent",
      metaJson: JSON.stringify(input.meta ?? {}),
    })
    .run();
}
