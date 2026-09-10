import Link from 'next/link'
export default function NotFound() { return <section className="load-state"><h1>This step isn’t on the path.</h1><p>Let’s get you back to the available lessons.</p><Link className="button primary" href="/learn">Back to learning path</Link></section> }
