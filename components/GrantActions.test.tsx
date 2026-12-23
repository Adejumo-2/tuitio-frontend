// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { api, type Grant } from "@/lib/api";

const refresh = vi.hoisted(() => vi.fn());
// Next returns the same router object on every render, and so must this.
vi.mock("next/navigation", () => {
  const router = { refresh };
  return { useRouter: () => router };
});
vi.mock("./WalletProvider", () => ({
  useWallet: () => ({ address: "GSCHOOL" }),
  freighterSigner: () => vi.fn(),
}));
vi.mock("@/lib/contracts", () => ({
  escrowClient: async () => ({
    attest_term: async () => ({
      signAndSend: async () => ({ sendTransactionResponse: { hash: "abc123" } }),
    }),
  }),
}));
vi.mock("@/lib/txStatus", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/txStatus")>()),
  txPollDelay: () => 0,
}));

import { GrantActions } from "./GrantActions";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it("refreshes the page once an action is indexed, and stays confirmed afterwards", async () => {
  const grant = {
    grant_id: 7,
    sponsor: "GSPONSOR",
    institution: "GSCHOOL",
    next_term: 0,
    status: "active",
  } as Grant;
  const term = (status: string) => [
    { grant_id: 7, term_index: 0, status, attested_at: 0, release_after: 0 },
  ];
  const terms = vi.spyOn(api, "terms").mockResolvedValue(term("attested"));

  const { rerender } = render(<GrantActions grant={grant} terms={term("pending")} />);
  fireEvent.click(screen.getByRole("button", { name: "Attest term 0" }));
  await waitFor(() => expect(refresh).toHaveBeenCalledOnce());

  // The refreshed props must not restart the confirmation against new state.
  rerender(<GrantActions grant={grant} terms={term("attested")} />);
  await new Promise((r) => setTimeout(r, 50));
  expect(terms).toHaveBeenCalledOnce();
  expect(refresh).toHaveBeenCalledOnce();
});
