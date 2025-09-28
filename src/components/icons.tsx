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
  Rocket,
  Check,
  Star,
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
  wand: (props: SVGProps<SVGSVGElement>) => (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      {...props}
    >
        <path d="M15 4V2"/>
        <path d="M15 16v-2"/>
        <path d="M11.25 12.5 9 15"/>
        <path d="M14.06 14.06 15 15"/>
        <path d="M18 9.5h2"/>
        <path d="M4 9.5h2"/>
        <path d="M18.37 5.63 19.8 4.2"/>
        <path d="M6.34 17.66 4.2 19.8"/>
        <path d="M19.8 19.8 18.37 18.37"/>
        <path d="M5.63 5.63 4.2 4.2"/>
        <path d="M12 22a10 10 0 0 0-8.66-5H12V7a10 10 0 0 0 8.66 5H12v10Z"/>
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
  restor: Rocket,
  studioArtist: (props: SVGProps<SVGSVGElement>) => {
    return (
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
            <path d="M26.2925 10.3708C25.433 9.5391 24.3216 8.95669 23.0991 8.67909C21.8767 8.40149 20.6015 8.43851 19.3976 8.7865C18.1937 9.13449 17.0988 9.7825 16.2163 10.665C15.3338 11.5475 14.6858 12.6425 14.3378 13.8463C13.9898 15.0502 14.0268 16.3254 14.3044 17.5479C14.582 18.7703 15.1645 19.8817 15.9961 20.7412L10.3708 26.2925C9.5391 27.152 8.95669 28.2634 8.67909 29.4859C8.40149 30.7083 8.43851 31.9835 8.7865 33.1874C9.13449 34.3913 9.7825 35.4862 10.665 36.3687C11.5475 37.2512 12.6425 37.9 13.8463 38.248C15.0502 38.596 16.3254 38.559 17.5479 38.2814C18.7703 38.0038 19.8817 37.4213 20.7412 36.5897L26.2925 29.4859" stroke="url(#paint0_linear_1_2)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M19.2592 15.9961C19.2592 17.0353 18.8475 18.0322 18.1068 18.7729C17.3661 19.5137 16.3692 19.9253 15.33 19.9253C14.2908 19.9253 13.2939 19.5137 12.5531 18.7729C11.8124 18.0322 11.4008 17.0353 11.4008 15.9961C11.4008 14.9569 11.8124 13.96 12.5531 13.2192C13.2939 12.4785 14.2908 12.0668 15.33 12.0668C16.3692 12.0668 17.3661 12.4785 18.1068 13.2192C18.8475 13.96 19.2592 14.9569 19.2592 15.9961Z" fill="#8B5CF6"/>
            <path d="M24.7878 10.3708C25.3789 10.9859 25.8458 11.7104 26.162 12.5029" stroke="#A78BFA" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M28.5992 15.9961C28.5992 17.4116 28.1691 18.7901 27.3752 19.9327C26.5813 21.0754 25.4673 21.9284 24.1957 22.3784" stroke="#C4B5FD" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M26.2925 22.8488C25.433 23.6805 24.3216 24.2629 23.0991 24.5405C21.8767 24.8181 20.6015 24.7811 19.3976 24.4331" stroke="#A78BFA" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M19.2592 27.2275C18.1969 27.561 17.0694 27.5959 15.9961 27.3301" stroke="#C4B5FD" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M22.8488 28.5992C22.0734 29.1866 21.1963 29.6545 20.2562 29.9813" stroke="#8B5CF6" strokeWidth="2" strokeLinejoin="round"/>
            <defs>
                <linearGradient id="paint0_linear_1_2" x1="17.4965" y1="8.47314" x2="17.4965" y2="38.4731" gradientUnits="userSpaceOnUse">
                <stop stopColor="#A78BFA"/>
                <stop offset="1" stopColor="#F472B6"/>
                </linearGradient>
            </defs>
        </svg>
    )
  },
  livePerformer: (props: SVGProps<SVGSVGElement>) => {
    return (
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
            <rect x="5" y="13" width="30" height="18" rx="2" stroke="#60A5FA" strokeWidth="2"/>
            <circle cx="11.5" cy="22.5" r="1.5" fill="#60A5FA"/>
            <circle cx="17.5" cy="22.5" r="1.5" fill="#60A5FA"/>
            <path d="M23 20H27" stroke="#60A5FA" strokeWidth="2" strokeLinecap="round"/>
            <path d="M23 25H27" stroke="#60A5FA" strokeWidth="2" strokeLinecap="round"/>
            <path d="M30 20H32" stroke="#60A5FA" strokeWidth="2" strokeLinecap="round"/>
            <path d="M30 25H32" stroke="#60A5FA" strokeWidth="2" strokeLinecap="round"/>
            <path d="M12 13V10C12 8.89543 12.8954 8 14 8H26C27.1046 8 28 8.89543 28 10V13" stroke="#60A5FA" strokeWidth="2"/>
        </svg>
    )
  },
  spinner: (props: SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
    </svg>
  ),
  check: (props: SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M20 6 9 17l-5-5"/>
    </svg>
  ),
  star: Star,
};

export type Icon = LucideIcon;
