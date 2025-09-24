import type { SVGProps } from "react";
import {
  LayoutDashboard,
  Search,
  Send,
  Bot,
  UploadCloud,
  User,
  PanelLeft,
  DollarSign,
  Users,
  Music,
  ChevronDown,
  LucideIcon,
  PlusCircle,
  MoreHorizontal,
  LogOut,
  X,
  ArrowRightLeft,
} from "lucide-react";

export const Icons = {
  logo: (props: SVGProps<SVGSVGElement>) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.72" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.72-1.72" />
    </svg>
  ),
  dashboard: LayoutDashboard,
  opportunities: Search,
  pitch: Send,
  aria: Bot,
  upload: UploadCloud,
  profile: User,
  menu: PanelLeft,
  dollarSign: DollarSign,
  users: Users,
  music: Music,
  chevronDown: ChevronDown,
  add: PlusCircle,
  more: MoreHorizontal,
  logout: LogOut,
  close: X,
  cashOut: ArrowRightLeft,
  spinner: (props: SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
    </svg>
  ),
  check: (props: SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M20 6 9 17l-5-5"/>
    </svg>
  )
};

export type Icon = LucideIcon;
