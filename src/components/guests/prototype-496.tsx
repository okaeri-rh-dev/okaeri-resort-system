// PROTOTYPE (#496): throwaway guests list, sheet and page layouts. Never merge to main.
// Three variants on /admin/guests?variant=A|B|C (row click opens ?guest=) and
// /admin/guests/<id>?variant=A|B|C. "old" shows today's screens. Edit, Anonymize and Delete are toast stubs.
import { useMemo, useState, type ReactNode } from "react";

import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import {
  createColumnHelper,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type SortingState,
} from "@tanstack/react-table";
import { ChevronLeft, Mail, Maximize2, Pencil, Phone } from "lucide-react";

import { DetailAuditSection, formatPhoneNumber } from "@/components/entity-detail";
import {
  ActionMenu,
  Button,
  DataTable,
  ListCard,
  ListCardRow,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SortableHeader,
  StatusBadge,
  TableSearch,
  toast,
} from "@/components/patterns";
import { PrototypeSwitcher } from "@/components/prototype/PrototypeSwitcher";
import { useUserRole } from "@/hooks";
import { useGuestBookings, useGuests } from "@/hooks/useGuests";
import { formatCurrency, formatTableDate, formatWeekdayDate, pluralize } from "@/lib/formatters";
import { statusBadgeProps } from "@/lib/status-tone";
import { useGuestStore } from "@/stores/useGuestStore";
import type { Booking, Guest } from "@/types";

const VARIANTS = [
  { key: "A", name: "Mirror bookings" },
  { key: "B", name: "Bookings first" },
  { key: "C", name: "Rail + manage card" },
  { key: "old", name: "Today" },
];
type Variant = "A" | "B" | "C";
type BookingLite = Pick<
  Booking,
  "booking_id" | "booking_reference" | "booking_status" | "check_in" | "check_out" | "total_amount"
>;

const stub = (what: string) => () => toast.info(`Prototype: ${what}`);
const isRepeat = (guest: Guest) => (guest.total_bookings ?? 0) >= 2;
const since = (guest: Guest) => (guest.created_at ? formatTableDate(guest.created_at) : "—");
const average = (guest: Guest) =>
  guest.total_bookings ? (guest.total_spent ?? 0) / guest.total_bookings : 0;

function RepeatBadge({ guest }: { guest: Guest }) {
  return isRepeat(guest) ? (
    <StatusBadge size="compact" tone="info">
      Repeat guest
    </StatusBadge>
  ) : null;
}

function AnonymizedBadge({ guest }: { guest: Guest }) {
  return guest.anonymized_at ? (
    <StatusBadge size="compact" tone="neutral">
      Anonymized
    </StatusBadge>
  ) : null;
}

function SectionCard({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section>
      <ListCard>
        <div className="flex min-h-8 items-center justify-between gap-2">
          <h2 className="font-display text-base font-semibold">{title}</h2>
          {action}
        </div>
        {children}
      </ListCard>
    </section>
  );
}

const EditButton = ({ guest }: { guest: Guest }) =>
  guest.anonymized_at ? null : (
    <Button variant="ghost" size="sm" className="-mr-2" onClick={stub("Guest edit sheet")}>
      <Pencil className="size-4" aria-hidden />
      Edit
    </Button>
  );

function PhoneLink({ guest }: { guest: Guest }) {
  if (guest.anonymized_at) return <span className="text-muted-foreground">Removed</span>;
  return guest.phone_number ? (
    <a href={`tel:${guest.phone_number}`} className="text-primary hover:underline">
      {formatPhoneNumber(guest.phone_number)}
    </a>
  ) : (
    <span className="text-muted-foreground">—</span>
  );
}

function EmailLink({ guest }: { guest: Guest }) {
  if (guest.anonymized_at) return <span className="text-muted-foreground">Removed</span>;
  return guest.email ? (
    <a href={`mailto:${guest.email}`} className="text-primary block truncate hover:underline">
      {guest.email}
    </a>
  ) : (
    <span className="text-muted-foreground">—</span>
  );
}

function ContactCard({ guest, onEdit = true }: { guest: Guest; onEdit?: boolean }) {
  return (
    <SectionCard title="Contact" action={onEdit && <EditButton guest={guest} />}>
      <ListCardRow label="Phone" value={<PhoneLink guest={guest} />} />
      <ListCardRow label="Email" value={<EmailLink guest={guest} />} />
    </SectionCard>
  );
}

function StatsCard({ guest }: { guest: Guest }) {
  return (
    <SectionCard title="Statistics">
      <ListCardRow label="Bookings" value={guest.total_bookings ?? 0} />
      <ListCardRow label="Total spent" value={formatCurrency(guest.total_spent ?? 0)} />
      <ListCardRow label="Average per booking" value={formatCurrency(average(guest))} />
      <ListCardRow label="Guest since" value={since(guest)} />
    </SectionCard>
  );
}

function BookingRow({ booking }: { booking: BookingLite }) {
  return (
    <li className="py-2">
      <Link
        to="/admin/bookings/$bookingId"
        params={{ bookingId: booking.booking_id }}
        className="hover:bg-muted -mx-1 block rounded px-1"
      >
        <div className="flex items-center justify-between gap-2 text-sm">
          <span className="font-medium">
            {formatWeekdayDate(booking.check_in)} – {formatWeekdayDate(booking.check_out)}
          </span>
          <StatusBadge size="compact" {...statusBadgeProps(booking.booking_status, "Pending")} />
        </div>
        <div className="text-muted-foreground flex justify-between text-xs tabular-nums">
          <span>{booking.booking_reference}</span>
          <span>{formatCurrency(booking.total_amount)}</span>
        </div>
      </Link>
    </li>
  );
}

function BookingsCard({
  bookings,
  limit,
  guestId,
}: {
  bookings: BookingLite[];
  limit?: number;
  guestId?: string;
}) {
  const sorted = [...bookings].sort((a, b) => b.check_in.localeCompare(a.check_in));
  const shown = limit ? sorted.slice(0, limit) : sorted;
  return (
    <SectionCard
      title={`Bookings · ${bookings.length}`}
      action={
        limit && guestId && bookings.length > limit ? (
          <Link
            to="/admin/guests/$guestId"
            params={{ guestId }}
            className="text-primary text-xs hover:underline"
          >
            All {bookings.length}
          </Link>
        ) : undefined
      }
    >
      {shown.length ? (
        <ul className="divide-y">
          {shown.map((booking) => (
            <BookingRow key={booking.booking_id} booking={booking} />
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground text-sm">No bookings.</p>
      )}
    </SectionCard>
  );
}

function GuestMenu({ guest }: { guest: Guest }) {
  const { isOwner, isAdmin } = useUserRole();
  const actions = [
    ...(isOwner && !guest.anonymized_at
      ? [{ label: "Anonymize guest", onClick: stub("Anonymize dialog") }]
      : []),
    ...(isAdmin
      ? [{ label: "Delete guest", onClick: stub("Delete dialog"), variant: "destructive" as const }]
      : []),
  ];
  return actions.length ? <ActionMenu label="More guest actions" actions={actions} /> : null;
}

/* ----------------------------------- list ----------------------------------- */

const column = createColumnHelper<Guest>();

function useGuestColumns(variant: Variant) {
  return useMemo(() => {
    const name = column.accessor("guest_name", {
      header: ({ header }) => <SortableHeader header={header}>Guest</SortableHeader>,
      cell: ({ row }) => (
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-medium">{row.original.guest_name}</span>
            <RepeatBadge guest={row.original} />
            <AnonymizedBadge guest={row.original} />
          </div>
          {variant === "B" && (
            <div className="text-muted-foreground truncate text-xs">
              {[row.original.phone_number, row.original.email].filter(Boolean).join(" · ") || "—"}
            </div>
          )}
          {variant === "A" && (
            <div className="text-muted-foreground text-xs">Since {since(row.original)}</div>
          )}
        </div>
      ),
    });
    const phone = column.accessor("phone_number", {
      header: "Phone",
      cell: ({ getValue }) => {
        const phone = getValue();
        return phone ? formatPhoneNumber(phone) : "—";
      },
    });
    const email = column.accessor("email", {
      header: "Email",
      cell: ({ getValue }) => <span className="block max-w-56 truncate">{getValue() ?? "—"}</span>,
      meta: { priority: "low" },
    });
    const bookings = column.accessor((g) => g.total_bookings ?? 0, {
      id: "bookings",
      header: ({ header }) => <SortableHeader header={header}>Bookings</SortableHeader>,
      meta: { align: "right" },
    });
    const spent = column.accessor((g) => g.total_spent ?? 0, {
      id: "spent",
      header: ({ header }) => <SortableHeader header={header}>Spent</SortableHeader>,
      cell: ({ getValue }) => formatCurrency(getValue()),
      meta: { align: "right" },
    });
    const sinceColumn = column.accessor((g) => g.created_at ?? "", {
      id: "since",
      header: ({ header }) => <SortableHeader header={header}>Guest since</SortableHeader>,
      cell: ({ row }) => since(row.original),
      meta: { priority: "low" },
    });
    const contact = column.display({
      id: "contact",
      header: "Contact",
      cell: ({ row }) => (
        <div className="text-xs">
          <div>
            {row.original.phone_number ? formatPhoneNumber(row.original.phone_number) : "—"}
          </div>
          <div className="text-muted-foreground max-w-56 truncate">{row.original.email ?? "—"}</div>
        </div>
      ),
    });
    if (variant === "A") return [name, phone, email, bookings, spent];
    if (variant === "B") return [name, bookings, spent, sinceColumn];
    return [name, contact, bookings, spent, sinceColumn];
  }, [variant]);
}

function GuestCardA({ guest, onOpen }: { guest: Guest; onOpen: () => void }) {
  return (
    <ListCard>
      <button type="button" onClick={onOpen} className="w-full space-y-1 text-left">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-base font-semibold">{guest.guest_name}</span>
            <RepeatBadge guest={guest} />
            <AnonymizedBadge guest={guest} />
          </div>
          <span className="text-sm font-semibold tabular-nums">
            {formatCurrency(guest.total_spent ?? 0)}
          </span>
        </div>
        <div className="text-muted-foreground flex justify-between gap-2 text-sm">
          <span className="truncate">
            {guest.phone_number ? formatPhoneNumber(guest.phone_number) : (guest.email ?? "—")}
          </span>
          <span className="shrink-0">
            {guest.total_bookings ?? 0} {pluralize(guest.total_bookings ?? 0, "booking")}
          </span>
        </div>
      </button>
    </ListCard>
  );
}

// B: a flat row, no card chrome, to fit more guests on a phone
function GuestCardB({ guest, onOpen }: { guest: Guest; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex w-full items-center justify-between gap-3 border-b px-1 py-2.5 text-left"
    >
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="truncate font-medium">{guest.guest_name}</span>
          <RepeatBadge guest={guest} />
        </div>
        <div className="text-muted-foreground truncate text-xs">
          {guest.phone_number ?? guest.email ?? "—"}
        </div>
      </div>
      <div className="shrink-0 text-right text-xs tabular-nums">
        <div className="font-semibold">{formatCurrency(guest.total_spent ?? 0)}</div>
        <div className="text-muted-foreground">
          {guest.total_bookings ?? 0} {pluralize(guest.total_bookings ?? 0, "booking")}
        </div>
      </div>
    </button>
  );
}

// C: card with call and email buttons, for reaching a guest from the list
function GuestCardC({ guest, onOpen }: { guest: Guest; onOpen: () => void }) {
  return (
    <ListCard>
      <button type="button" onClick={onOpen} className="w-full space-y-1 text-left">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-base font-semibold">{guest.guest_name}</span>
          <RepeatBadge guest={guest} />
          <AnonymizedBadge guest={guest} />
        </div>
        <div className="text-muted-foreground text-xs tabular-nums">
          {guest.total_bookings ?? 0} {pluralize(guest.total_bookings ?? 0, "booking")} ·{" "}
          {formatCurrency(guest.total_spent ?? 0)} · since {since(guest)}
        </div>
      </button>
      {!guest.anonymized_at && (
        <div className="flex gap-2">
          {guest.phone_number && (
            <Button asChild variant="outline" size="sm" className="flex-1">
              <a href={`tel:${guest.phone_number}`}>
                <Phone className="size-4" aria-hidden />
                Call
              </a>
            </Button>
          )}
          {guest.email && (
            <Button asChild variant="outline" size="sm" className="flex-1">
              <a href={`mailto:${guest.email}`}>
                <Mail className="size-4" aria-hidden />
                Email
              </a>
            </Button>
          )}
        </div>
      )}
    </ListCard>
  );
}

const CARDS = { A: GuestCardA, B: GuestCardB, C: GuestCardC };

export function PrototypeGuestsList({ variant }: { variant: Variant }) {
  const navigate = useNavigate({ from: "/admin/guests" });
  const { searchQuery, setSearchQuery } = useGuestStore();
  const { data: guests = [], isLoading } = useGuests();
  const [sorting, setSorting] = useState<SortingState>([]);
  const columns = useGuestColumns(variant);
  const table = useReactTable({
    data: guests,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getRowId: (g) => g.guest_id,
  });
  const open = (guestId: string) =>
    void navigate({ search: (prev) => ({ ...prev, guest: guestId }) });
  const Card = CARDS[variant];

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Guests</h1>
          <p className="text-muted-foreground">Everyone who has booked a stay</p>
        </div>
        <ActionMenu
          label="More guest actions"
          actions={[{ label: "Export CSV", onClick: stub("Export CSV") }]}
        />
      </div>
      <div className="flex items-center justify-between gap-3">
        <TableSearch
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search name, email or phone"
          className="max-w-sm flex-1"
        />
        <span className="text-muted-foreground shrink-0 text-xs tabular-nums">
          {isLoading ? "…" : `${guests.length} ${pluralize(guests.length, "guest")}`}
        </span>
      </div>
      <DataTable
        table={table}
        label="Guests"
        virtualize
        onRowClick={(row) => open(row.original.guest_id)}
        renderCard={(row) => (
          <Card guest={row.original} onOpen={() => open(row.original.guest_id)} />
        )}
      />
      <PrototypeGuestSheet variant={variant} guests={guests} />
    </div>
  );
}

/* ----------------------------------- sheet ---------------------------------- */

function PrototypeGuestSheet({ variant, guests }: { variant: Variant; guests: Guest[] }) {
  const { guest: guestId } = useSearch({ from: "/admin/guests" });
  const navigate = useNavigate({ from: "/admin/guests" });
  const guest = guests.find((g) => g.guest_id === guestId);
  const close = () =>
    void navigate({ search: (prev) => ({ ...prev, guest: undefined }), replace: true });

  return (
    <Sheet open={!!guest} onOpenChange={(isOpen) => !isOpen && close()}>
      <SheetContent className="medium:max-w-md w-full overflow-y-auto">
        {guest && <SheetBody variant={variant} guest={guest} />}
      </SheetContent>
    </Sheet>
  );
}

function SheetBody({ variant, guest }: { variant: Variant; guest: Guest }) {
  const { data: bookings = [] } = useGuestBookings(guest.guest_id);
  return (
    <div className="flex flex-col gap-4">
      <Button
        asChild
        variant="ghost"
        className="expanded:w-auto expanded:px-3 absolute top-0.5 right-12 h-11 w-11 p-0"
      >
        <Link
          to="/admin/guests/$guestId"
          params={{ guestId: guest.guest_id }}
          search={{ variant }}
          aria-label="Open full page"
        >
          <Maximize2 className="size-4" aria-hidden />
          <span className="expanded:inline hidden">Full page</span>
        </Link>
      </Button>
      <div className="expanded:pr-36 space-y-1 pr-24">
        <SheetTitle className="font-display text-xl break-words">{guest.guest_name}</SheetTitle>
        <SheetDescription asChild>
          <div>
            <GuestHeaderLine guest={guest} />
          </div>
        </SheetDescription>
      </div>

      {variant === "A" && (
        <>
          <ContactCard guest={guest} onEdit={false} />
          <StatsCard guest={guest} />
          <BookingsCard bookings={bookings} limit={3} guestId={guest.guest_id} />
        </>
      )}
      {variant === "B" && (
        <>
          <ContactButtons guest={guest} />
          <FigureStrip guest={guest} />
          <BookingsCard bookings={bookings} />
        </>
      )}
      {variant === "C" && (
        <>
          <ContactCard guest={guest} onEdit={false} />
          <StatsCard guest={guest} />
          <p className="text-muted-foreground text-xs">
            Bookings, edits and history are on the full page.
          </p>
        </>
      )}
    </div>
  );
}

/* --------------------------------- shared bits --------------------------------- */

function GuestHeaderLine({ guest }: { guest: Guest }) {
  return (
    <div className="text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1 text-xs tabular-nums">
      <RepeatBadge guest={guest} />
      <AnonymizedBadge guest={guest} />
      <span>
        {guest.total_bookings ?? 0} {pluralize(guest.total_bookings ?? 0, "booking")}
      </span>
      <span aria-hidden>·</span>
      <span>{formatCurrency(guest.total_spent ?? 0)} spent</span>
      <span aria-hidden>·</span>
      <span>since {since(guest)}</span>
    </div>
  );
}

function ContactButtons({ guest }: { guest: Guest }) {
  if (guest.anonymized_at)
    return <p className="text-muted-foreground text-sm">Personal details removed.</p>;
  return (
    <div className="flex flex-wrap gap-2">
      {guest.phone_number && (
        <Button asChild variant="outline" size="sm">
          <a href={`tel:${guest.phone_number}`}>
            <Phone className="size-4" aria-hidden />
            {formatPhoneNumber(guest.phone_number)}
          </a>
        </Button>
      )}
      {guest.email && (
        <Button asChild variant="outline" size="sm" className="max-w-full">
          <a href={`mailto:${guest.email}`}>
            <Mail className="size-4" aria-hidden />
            <span className="truncate">{guest.email}</span>
          </a>
        </Button>
      )}
    </div>
  );
}

function FigureStrip({ guest }: { guest: Guest }) {
  const figures = [
    ["Bookings", String(guest.total_bookings ?? 0)],
    ["Spent", formatCurrency(guest.total_spent ?? 0)],
    ["Average", formatCurrency(average(guest))],
  ];
  return (
    <dl className="grid grid-cols-3 divide-x rounded-lg border">
      {figures.map(([label, value]) => (
        <div key={label} className="px-3 py-2">
          <dt className="text-muted-foreground text-xs">{label}</dt>
          <dd className="font-display text-base font-semibold tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function BackLink() {
  return (
    <Link
      to="/admin/guests"
      className="text-muted-foreground hover:text-foreground flex w-fit items-center gap-1 text-xs"
    >
      <ChevronLeft className="size-3" aria-hidden />
      Guests
    </Link>
  );
}

function ManageCard({ guest }: { guest: Guest }) {
  const { isOwner, isAdmin } = useUserRole();
  if (!isOwner && !isAdmin) return null;
  return (
    <SectionCard title="Manage guest">
      {isOwner && !guest.anonymized_at && (
        <div className="flex items-center justify-between gap-3">
          <p className="text-muted-foreground text-sm">
            Remove personal details from this guest and their bookings.
          </p>
          <Button variant="outline" size="sm" onClick={stub("Anonymize dialog")}>
            Anonymize
          </Button>
        </div>
      )}
      {isAdmin && (
        <div className="flex items-center justify-between gap-3">
          <p className="text-muted-foreground text-sm">
            Delete the guest record. Not allowed while it has bookings.
          </p>
          <Button variant="destructive" size="sm" onClick={stub("Delete dialog")}>
            Delete
          </Button>
        </div>
      )}
    </SectionCard>
  );
}

/* ----------------------------------- page ----------------------------------- */

type GuestWithBookings = Guest & { bookings?: BookingLite[] | null };

export function PrototypeGuestPage({
  variant,
  guest,
}: {
  variant: Variant;
  guest: GuestWithBookings;
}) {
  const { isManager } = useUserRole();
  const bookings = guest.bookings ?? [];
  const history = isManager && <DetailAuditSection entityType="guest" entityId={guest.guest_id} />;

  if (variant === "A")
    return (
      <div className="@container space-y-6">
        <header className="flex flex-col gap-3 @2xl:flex-row @2xl:items-start @2xl:justify-between">
          <div className="min-w-0 space-y-1">
            <BackLink />
            <h1 className="font-display text-2xl font-semibold break-words">{guest.guest_name}</h1>
            <GuestHeaderLine guest={guest} />
          </div>
          <GuestMenu guest={guest} />
        </header>
        <div className="grid grid-cols-1 items-start gap-4 @2xl:grid-cols-2">
          <div className="space-y-4">
            <ContactCard guest={guest} />
            <StatsCard guest={guest} />
          </div>
          <BookingsCard bookings={bookings} />
        </div>
        {history}
      </div>
    );

  if (variant === "B")
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <header className="space-y-2">
          <BackLink />
          <div className="flex items-start justify-between gap-2">
            <h1 className="font-display text-2xl font-semibold break-words">{guest.guest_name}</h1>
            <div className="flex items-center">
              <EditButton guest={guest} />
              <GuestMenu guest={guest} />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <RepeatBadge guest={guest} />
            <AnonymizedBadge guest={guest} />
            <span className="text-muted-foreground text-xs">Guest since {since(guest)}</span>
          </div>
          <ContactButtons guest={guest} />
        </header>
        <FigureStrip guest={guest} />
        <BookingsCard bookings={bookings} />
        {history}
      </div>
    );

  return (
    <div className="@container space-y-6">
      <header className="space-y-1">
        <BackLink />
        <h1 className="font-display text-2xl font-semibold break-words">{guest.guest_name}</h1>
        <div className="flex flex-wrap items-center gap-1.5">
          <RepeatBadge guest={guest} />
          <AnonymizedBadge guest={guest} />
        </div>
      </header>
      <div className="grid grid-cols-1 items-start gap-4 @2xl:grid-cols-[1fr_20rem]">
        <div className="space-y-4 @2xl:order-2">
          <ContactCard guest={guest} />
          <StatsCard guest={guest} />
        </div>
        <div className="space-y-4 @2xl:order-1">
          <BookingsCard bookings={bookings} />
          {history}
          <ManageCard guest={guest} />
        </div>
      </div>
    </div>
  );
}

export function GuestsSwitcher({
  current,
  onChange,
}: {
  current: string;
  onChange: (key: string) => void;
}) {
  return <PrototypeSwitcher variants={VARIANTS} current={current} onChange={onChange} />;
}
