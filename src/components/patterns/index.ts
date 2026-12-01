/**
 * The kit: the only UI import point for product code (DESIGN.md, Components).
 *
 * The 21 plain primitives are re-exported unchanged. Table, Badge, Alert, Form and Calendar are
 * reached only through their patterns. Each pattern documents its usage in TSDoc; the authoring
 * rules live in ./CLAUDE.md.
 */

// Primitives, unchanged
export * from "@/components/ui/button";
export * from "@/components/ui/card";
export * from "@/components/ui/input";
export * from "@/components/ui/textarea";
export * from "@/components/ui/label";
export * from "@/components/ui/checkbox";
export * from "@/components/ui/switch";
export * from "@/components/ui/select";
export * from "@/components/ui/separator";
export * from "@/components/ui/dialog";
export * from "@/components/ui/alert-dialog";
export * from "@/components/ui/sheet";
export * from "@/components/ui/popover";
export * from "@/components/ui/dropdown-menu";
export * from "@/components/ui/tabs";
export * from "@/components/ui/collapsible";
export { Skeleton } from "@/components/ui/skeleton";
export * from "@/components/ui/progress";
export * from "@/components/ui/scroll-area";
export * from "@/components/ui/hover-card";
export { Toaster } from "@/components/ui/sonner";
export { toast } from "sonner";

// Patterns
export { StatusBadge, type StatusBadgeProps } from "./StatusBadge";
export type { StatusTone } from "./status-tone-classes";
export { staleProps } from "./stale-props";
export { Callout, type CalloutProps } from "./Callout";
export {
  LeaveWithoutSavingDialog,
  type LeaveWithoutSavingDialogProps,
} from "./LeaveWithoutSavingDialog";
export { Form, FormField, type FormFieldProps } from "./FormField";
export { SelectControl, type SelectControlProps } from "./SelectControl";
export { PageHeader, type PageHeaderProps } from "./PageHeader";
export {
  DatePicker,
  DateRangePicker,
  type DatePickerProps,
  type DateRange,
  type DateRangePickerProps,
} from "./DatePicker";
export {
  InlineCalendar,
  type CalendarDayButtonProps,
  type InlineCalendarProps,
} from "./InlineCalendar";
export { DetailPageLayout, type Breadcrumb, type DetailPageLayoutProps } from "./DetailPageLayout";
export { DetailSection, type DetailSectionProps } from "./DetailSection";
export { DetailField, type DetailFieldProps } from "./DetailField";
export { TableSkeleton, type TableSkeletonProps } from "./TableSkeleton";
export { FormSkeleton, type FormSkeletonProps } from "./FormSkeleton";
export { SortableHeader, type SortableHeaderProps } from "./SortableHeader";
export { TableSearch, type TableSearchProps } from "./TableSearch";
export { PasswordInput, type PasswordInputProps } from "./PasswordInput";
export { FilterPopover, type FilterPopoverProps } from "./FilterPopover";
export { FilterBar, type FilterBarProps } from "./FilterBar";
export { TablePagination, type TablePaginationProps } from "./TablePagination";
export { ListCard, type ListCardProps } from "./ListCard";
export { ListCardRow, type ListCardRowProps } from "./ListCardRow";
export { ActionMenu, type ActionMenuAction, type ActionMenuProps } from "./ActionMenu";
export { TableEmptyState, type TableEmptyStateProps } from "./TableEmptyState";
export { DataTable, type DataTableProps } from "./DataTable";
export { Logo, type LogoProps } from "./Logo";
export { LogoLoader, type LogoLoaderProps } from "./LogoLoader";
export { logoLoaderSizes } from "./logo-loader-sizes";
export { PageLoader } from "./PageLoader";
export { BrandedScreen, type BrandedScreenProps } from "./BrandedScreen";
export {
  AppShell,
  type AppShellProps,
  type ShellAction,
  type ShellBrand,
  type ShellDestination,
  type ShellGroup,
} from "./AppShell";
export { usePageBottomBarRef } from "./published-height";
export { PageBottomBar, type PageBottomBarProps } from "./PageBottomBar";
export type { ShellTheme, ThemeSetting } from "./ThemeControls";
