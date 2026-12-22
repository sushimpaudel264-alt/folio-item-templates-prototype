/**
 * The Stripes components this prototype uses, from FOLIO's own component library
 * (@folio/stripes-components), with the props used here typed. Import them from this file only.
 */
import type {
  ChangeEvent, ComponentType, KeyboardEvent, MouseEvent, ReactNode, Ref,
} from "react";
import {
  Accordion as AccordionC, AccordionSet as AccordionSetC, AccordionStatus as AccordionStatusC, ExpandAllButton as ExpandAllButtonC,
} from "@folio/stripes-components/lib/Accordion";
import BadgeC from "@folio/stripes-components/lib/Badge";
import ButtonC from "@folio/stripes-components/lib/Button";
import CalloutC from "@folio/stripes-components/lib/Callout";
import CheckboxC from "@folio/stripes-components/lib/Checkbox";
import ConfirmationModalC from "@folio/stripes-components/lib/ConfirmationModal/ConfirmationModal";
import DatepickerC from "@folio/stripes-components/lib/Datepicker";
import DropdownC from "@folio/stripes-components/lib/Dropdown";
import DropdownMenuC from "@folio/stripes-components/lib/DropdownMenu";
import HeadlineC from "@folio/stripes-components/lib/Headline";
import KeyValueC from "@folio/stripes-components/lib/KeyValue";
import LabelC from "@folio/stripes-components/lib/Label";
import { Col as ColC, Row as RowC } from "@folio/stripes-components/lib/LayoutGrid";
import MessageBannerC from "@folio/stripes-components/lib/MessageBanner";
import ModalC from "@folio/stripes-components/lib/Modal";
import ModalFooterC from "@folio/stripes-components/lib/ModalFooter";
import MultiColumnListC from "@folio/stripes-components/lib/MultiColumnList";
import NavListC from "@folio/stripes-components/lib/NavList";
import NavListItemC from "@folio/stripes-components/lib/NavListItem";
import NavListSectionC from "@folio/stripes-components/lib/NavListSection";
import PaneC from "@folio/stripes-components/lib/Pane";
import PaneFooterC from "@folio/stripes-components/lib/PaneFooter";
import PanesetC from "@folio/stripes-components/lib/Paneset";
import RadioButtonC from "@folio/stripes-components/lib/RadioButton";
import RepeatableFieldC from "@folio/stripes-components/lib/RepeatableField";
import SelectC from "@folio/stripes-components/lib/Select";
import SelectionC from "@folio/stripes-components/lib/Selection";
import TextAreaC from "@folio/stripes-components/lib/TextArea";
import TextFieldC from "@folio/stripes-components/lib/TextField";

type Children = { children?: ReactNode };

export interface ButtonProps extends Children {
  buttonStyle?: string;
  type?: "button" | "submit";
  onClick?: (e: MouseEvent<HTMLButtonElement>) => void;
  onKeyDown?: (e: KeyboardEvent<HTMLButtonElement>) => void;
  disabled?: boolean;
  marginBottom0?: boolean;
  fullWidth?: boolean;
  id?: string;
  role?: string;
  buttonRef?: Ref<HTMLButtonElement>;
  autoFocus?: boolean;
  "aria-label"?: string;
  "aria-haspopup"?: "menu" | boolean;
  "aria-expanded"?: boolean;
  "aria-controls"?: string;
  "aria-describedby"?: string;
  "aria-current"?: "page";
  "data-autofocus"?: boolean;
}
export const Button = ButtonC as ComponentType<ButtonProps>;

interface FieldCommon {
  id: string;
  label?: ReactNode;
  required?: boolean;
  /** A node, so the message can carry an id that aria-describedby points to. */
  error?: ReactNode;
  disabled?: boolean;
  marginBottom0?: boolean;
  "aria-describedby"?: string;
  "aria-label"?: string;
}

export interface TextFieldProps extends FieldCommon {
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onBlur?: () => void;
  endControl?: ReactNode;
  inputClass?: string;
  readOnly?: boolean;
  hasClearIcon?: boolean;
  autoFocus?: boolean;
}
export const TextField = TextFieldC as ComponentType<TextFieldProps>;

export interface TextAreaProps extends FieldCommon {
  value: string;
  onChange: (e: ChangeEvent<HTMLTextAreaElement>) => void;
  onBlur?: () => void;
  rows?: number;
  fullWidth?: boolean;
}
export const TextArea = TextAreaC as ComponentType<TextAreaProps>;

/** Stripes' filterable single select (downshift combobox). onChange gets the chosen value. */
export interface SelectionProps {
  id: string;
  label?: ReactNode;
  "aria-label"?: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  dataOptions: SelectOption[];
  placeholder?: string;
  error?: ReactNode;
  required?: boolean;
  marginBottom0?: boolean;
  usePortal?: boolean;
  onFilter?: (filter: string, options: SelectOption[]) => SelectOption[];
}
export const Selection = SelectionC as ComponentType<SelectionProps>;

/** The array side of react-final-form-arrays' `fields`, as RepeatableField reads it. */
export interface RepeatableFields { length: number; map: <R>(fn: (name: string, index: number) => R) => R[] }
export const RepeatableField = RepeatableFieldC as ComponentType<{
  id?: string;
  fields: RepeatableFields;
  onAdd: () => void;
  onRemove?: (index: number) => void;
  renderField: (name: string, index: number) => ReactNode;
  addLabel?: ReactNode;
  legend?: ReactNode;
  headLabels?: ReactNode;
  emptyMessage?: ReactNode;
  canAdd?: boolean;
  canRemove?: boolean;
}>;

/** Datepicker's change event carries the backend value on its target. */
export const Datepicker = DatepickerC as ComponentType<{
  id: string;
  label: ReactNode;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  backendDateStandard?: string;
  usePortal?: boolean;
  "aria-describedby"?: string;
}>;

export const Label = LabelC as ComponentType<Children & { tagName?: "label" | "legend" | "div"; required?: boolean; id?: string; htmlFor?: string }>;

export const ConfirmationModal = ConfirmationModalC as ComponentType<{
  id?: string;
  open: boolean;
  heading: ReactNode;
  message: ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
  confirmLabel?: ReactNode;
  cancelLabel?: ReactNode;
  buttonStyle?: string;
}>;

export interface SelectOption { label: string; value: string; disabled?: boolean }
export interface SelectProps extends FieldCommon {
  value: string;
  onChange: (e: ChangeEvent<HTMLSelectElement>) => void;
  dataOptions: SelectOption[];
  selectClass?: string;
}
export const Select = SelectC as ComponentType<SelectProps>;

export interface CheckboxProps {
  id: string;
  label?: ReactNode;
  checked: boolean;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onBlur?: () => void;
  inline?: boolean;
  "aria-describedby"?: string;
  "aria-label"?: string;
}
export const Checkbox = CheckboxC as ComponentType<CheckboxProps>;

export interface RadioButtonProps {
  id: string;
  name: string;
  label: ReactNode;
  checked: boolean;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
}
export const RadioButton = RadioButtonC as ComponentType<RadioButtonProps>;

export interface PaneProps extends Children {
  id?: string;
  paneTitle?: ReactNode;
  paneSub?: ReactNode;
  defaultWidth: string;
  lastMenu?: ReactNode;
  firstMenu?: ReactNode;
  footer?: ReactNode;
  dismissible?: boolean;
  onClose?: () => void;
  padContent?: boolean;
}
export const Pane = PaneC as ComponentType<PaneProps>;
export const Paneset = PanesetC as ComponentType<Children & { id?: string; isRoot?: boolean; static?: boolean }>;
export const PaneFooter = PaneFooterC as ComponentType<{ renderStart?: ReactNode; renderEnd?: ReactNode }>;

export interface AccordionProps extends Children {
  id: string;
  label: ReactNode;
  /** Stripes passes this on to the header, which reads the heading level from its own headerProps. */
  headerProps?: { headerProps: { headingLevel: 1 | 2 | 3 | 4 | 5 | 6 } };
  displayWhenOpen?: ReactNode;
  displayWhenClosed?: ReactNode;
}
export const Accordion = AccordionC as ComponentType<AccordionProps>;
export const AccordionSet = AccordionSetC as ComponentType<Children>;
/** Holds the open state of the accordions inside, so ExpandAllButton can open or close them all. */
export const AccordionStatus = AccordionStatusC as ComponentType<Children>;
export const ExpandAllButton = ExpandAllButtonC as ComponentType<{ id?: string }>;

export const Headline = HeadlineC as ComponentType<Children & {
  size?: "small" | "medium" | "large" | "x-large" | "xx-large";
  tag?: "h1" | "h2" | "h3" | "h4" | "p" | "div";
  margin?: "none" | "small" | "medium" | "large" | "x-large" | "xx-large";
  weight?: "regular" | "medium" | "bold" | "black";
  faded?: boolean;
  id?: string;
  tabIndex?: number;
  ref?: Ref<HTMLHeadingElement>;
}>;

export const KeyValue = KeyValueC as ComponentType<{ label: ReactNode; value?: ReactNode; children?: ReactNode }>;
export const Row = RowC as ComponentType<Children & { className?: string }>;
export const Col = ColC as ComponentType<Children & { xs?: number | boolean; sm?: number; md?: number; lg?: number }>;
export const Badge = BadgeC as ComponentType<Children & { color?: "primary" | "red" | "default" }>;

export interface MessageBannerProps extends Children {
  type?: "default" | "success" | "warning" | "error";
  icon?: string;
  "aria-live"?: "polite" | "assertive" | "off";
  element?: string;
  contentClassName?: string;
  className?: string;
}
export const MessageBanner = MessageBannerC as ComponentType<MessageBannerProps>;

export interface ModalProps extends Children {
  open: boolean;
  label: string;
  id?: string;
  dismissible?: boolean;
  onClose: () => void;
  footer?: ReactNode;
  size?: "small" | "medium" | "large";
  restoreFocus?: boolean;
  ariaLabel?: string;
}
export const Modal = ModalC as ComponentType<ModalProps>;
export const ModalFooter = ModalFooterC as ComponentType<Children>;

export interface TriggerArgs {
  triggerRef: Ref<HTMLButtonElement>;
  onToggle: (e?: unknown) => void;
  ariaProps: { "aria-expanded": boolean; "aria-haspopup": string };
  keyHandler: (e: KeyboardEvent) => void;
  open: boolean;
}
export interface MenuArgs { onToggle: (e?: unknown) => void; open: boolean; keyHandler: (e: KeyboardEvent) => void }
export const Dropdown = DropdownC as ComponentType<{
  id?: string;
  open?: boolean;
  onToggle?: (e?: unknown) => void;
  renderTrigger: (args: TriggerArgs) => ReactNode;
  renderMenu: (args: MenuArgs) => ReactNode;
  placement?: string;
  usePortal?: boolean;
}>;
export const DropdownMenu = DropdownMenuC as ComponentType<Children & {
  role?: "menu";
  "aria-label"?: string;
  id?: string;
  onToggle?: (e?: unknown) => void;
  minWidth?: string;
}>;

export const NavList = NavListC as ComponentType<Children & { "aria-label"?: string }>;
export const NavListSection = NavListSectionC as ComponentType<Children & { label?: ReactNode; activeLink?: string; className?: string }>;
export const NavListItem = NavListItemC as ComponentType<Children & {
  onClick?: () => void;
  isActive?: boolean;
  type?: "button";
  "aria-current"?: "page";
  disabled?: boolean;
}>;

export interface MCLProps<Row> {
  id?: string;
  contentData: Row[];
  visibleColumns: string[];
  columnMapping: Record<string, ReactNode>;
  formatter?: Record<string, (row: Row) => ReactNode>;
  columnWidths?: Record<string, string>;
  interactive?: boolean;
  isEmptyMessage?: ReactNode;
  ariaLabel?: string;
  rowMetadata?: string[];
  getCellClass?: (defaultClass: string) => string;
  autosize?: boolean;
  wrapCells?: boolean;
  /** Clickable rows get tabIndex 0 and open the record, as in FOLIO's lists and EntryManager. */
  onRowClick?: (e: unknown, row: Row) => void;
  isSelected?: (args: { item: Row }) => boolean;
}
type MCL = <Row extends object>(props: MCLProps<Row>) => ReactNode;
export const MultiColumnList = MultiColumnListC as MCL;

export interface CalloutHandle { sendCallout: (c: { type?: "success" | "info" | "error" | "warning"; message: ReactNode; timeout?: number }) => void }
export const Callout = CalloutC as ComponentType<{ ref: Ref<CalloutHandle> }>;

/** Accordion headerProps for an h2 section heading (Stripes' default is h3). */
export const H2: NonNullable<AccordionProps["headerProps"]> = { headerProps: { headingLevel: 2 } };
