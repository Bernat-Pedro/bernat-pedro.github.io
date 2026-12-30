import Link from "next/link";
export default function NotFound() { return <div className="wrap min-h-[60vh] py-24"><h1 className="t-1">This page is not on the chart</h1><p className="lead mt-4">The address may be wrong, or the page has moved.</p><Link href="/" className="btn btn-solid mt-8">Back to the overview</Link></div>; }
