import type {Metadata} from "next";import "./globals.css";
export const metadata:Metadata={title:"Authantication — One identity, multiple websites",description:"Central email authentication and account access for connected websites.",robots:{index:false,follow:false}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>;}