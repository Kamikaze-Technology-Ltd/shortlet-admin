"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminApi, dateTime, money } from "@/lib/api";
import { Badge, Button, Card, Empty, ErrorText, Loading, Page, Pager, SearchBox, Select, Table, Td, Toolbar } from "./ui";

const PAGE_SIZE = 25;
const TONE = { signed_up: "grey", qualified: "amber", paid: "green" } as const;

/** Who invited whom. A reward is earned when the invited person pays for their first booking; pay it out, then mark it paid. */
export default function Referrals() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const query = { search, status, page, page_size: PAGE_SIZE };
  const list = useQuery({ queryKey: ["referrals", query], queryFn: () => adminApi.referrals(query), placeholderData: (prev) => prev });
  const paid = useMutation({
    mutationFn: (id: number) => adminApi.markReferralPaid(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["referrals"] }),
  });

  return (
    <Page title="Referrals" subtitle="Friends invited with a referral code. Pay out earned rewards, then mark them paid." wide>
      <Toolbar>
        <SearchBox
          value={search}
          onChange={(v: string) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Code, name or email"
        />
        <Select
          label="Status"
          value={status}
          onChange={(v: string) => {
            setStatus(v);
            setPage(1);
          }}
          options={[["", "Any status"], ["signed_up", "Signed up"], ["qualified", "Reward to pay"], ["paid", "Paid"]] as const}
        />
      </Toolbar>
      <Card pad={false}>
        {list.isPending && <Loading />}
        {list.error && <ErrorText error={list.error} />}
        {list.data && !list.data.results.length && <Empty>No referrals yet.</Empty>}
        {!!list.data?.results.length && (
          <>
            <Table head={["Referrer", "Invited", "Status", "Reward", "Date", ""]}>
              {list.data.results.map((r) => (
                <tr key={r.id}>
                  <Td>
                    <p className="font-medium text-brand-950">{r.referrer_name}</p>
                    <p className="text-xs text-muted">{r.referrer_email} · {r.code}</p>
                  </Td>
                  <Td>
                    <p>{r.referred_name}</p>
                    <p className="text-xs text-muted">{r.referred_email}</p>
                  </Td>
                  <Td>
                    <Badge tone={TONE[r.status]}>{r.status_label}</Badge>
                  </Td>
                  <Td className="whitespace-nowrap">{r.status === "signed_up" ? "—" : money(r.reward_amount, r.reward_currency)}</Td>
                  <Td className="whitespace-nowrap">{dateTime(r.created_at)}</Td>
                  <Td>
                    {r.status === "qualified" && (
                      <Button onClick={() => paid.mutate(r.id)} busy={paid.isPending} size="sm">
                        Mark paid
                      </Button>
                    )}
                  </Td>
                </tr>
              ))}
            </Table>
            <Pager page={page} count={list.data.count} size={PAGE_SIZE} onPage={setPage} />
          </>
        )}
      </Card>
    </Page>
  );
}
