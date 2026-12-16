import type {Metadata} from "next";import "./globals.css";
export const metadata:Metadata={title:"Authantication — Secure account access",description:"Secure email verification and account authentication.",robots:{index:false,follow:false}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}