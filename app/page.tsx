import Link from 'next/link'
import { ArrowRight, Check, Code, Database, Key, Lightning, Path, Table } from '@phosphor-icons/react/dist/ssr'

function SchemaArtwork() {
  return <div className="schema-art" aria-label="A visual database schema connecting books, members, and loans" role="img">
    <div className="schema-node node-books"><span><Table size={18} weight="bold" />books</span><p><b>PK</b> book_id</p><p>title</p></div>
    <div className="schema-node node-loans"><span><Path size={18} weight="bold" />loans</span><p><b>FK</b> book_id</p><p><b>FK</b> member_id</p></div>
    <div className="schema-node node-members"><span><Key size={18} weight="bold" />members</span><p><b>PK</b> member_id</p><p>name</p></div>
    <svg className="schema-lines" viewBox="0 0 600 430" aria-hidden="true"><path d="M190 133 C260 133 257 215 326 215"/><path d="M420 245 C470 266 484 324 432 346"/><circle cx="190" cy="133" r="7"/><circle cx="326" cy="215" r="7"/><circle cx="420" cy="245" r="7"/><circle cx="432" cy="346" r="7"/></svg>
    <span className="art-chip chip-one">One-to-many</span><span className="art-chip chip-two">Connected data</span>
  </div>
}

export default function LandingPage() {
  return <>
    <section className="landing-hero">
      <div className="hero-copy"><p className="eyebrow">Learn by doing</p><h1>Understand data.<br />Build with SQL.</h1><p>Learn database design and SQL with short lessons and hands-on practice.</p></div>
      <SchemaArtwork />
    </section>
    <section id="how-it-works" className="landing-principles" aria-label="How SchemaQuest works">
      <article><span>01</span><div className="principle-heading"><Lightning size={25} /><h2>Learn in small steps</h2></div><p>One clear idea at a time, usually in a few focused minutes.</p></article>
      <article><span>02</span><div className="principle-heading"><Database size={25} /><h2>Work with real concepts</h2></div><p>Tables, keys, relationships, ER models, and practical SQL.</p></article>
      <article><span>03</span><div className="principle-heading"><Check size={25} /><h2>Understand mistakes</h2></div><p>Immediate explanations show why an answer works and how to improve.</p></article>
    </section>
    <section id="curriculum" className="landing-section curriculum-section"><div className="section-intro"><p className="eyebrow">The full curriculum</p><h2>From tables<br />to queries.</h2><p>Database foundations, keys, relationships, normalisation, ER diagrams, and real SQL practice.</p></div><div className="curriculum-map"><article className="curriculum-card card-violet"><Table size={26} aria-hidden="true" /><div className="curriculum-card-copy"><h3>Database basics</h3><p>Tables, records, fields, and data types.</p></div></article><article className="curriculum-card card-mint"><Key size={26} aria-hidden="true" /><div className="curriculum-card-copy"><h3>Keys & relationships</h3><p>Identify records, connect tables, and avoid duplication.</p></div></article><article className="curriculum-card card-sun"><Code size={26} aria-hidden="true" /><div className="curriculum-card-copy"><h3>ER modelling & SQL</h3><p>Draw relationships and query connected data.</p></div></article></div></section>
    <section id="why-schemaquest" className="landing-section landing-cta"><div><p className="eyebrow">Ready when you are</p><h2>Your first database concept is eight minutes away.</h2></div><Link className="button ink" href="/account?mode=signup&returnTo=%2Flearn%2Ftables-rows-columns">Start the first lesson <ArrowRight size={18} /></Link></section>
    <footer className="marketing-footer"><div><span className="brand footer-brand"><span className="brand-mark" aria-hidden="true"><i /><i /><i /></span><span>SchemaQuest</span></span><p>Learn databases by doing.</p></div><div><a href="#how-it-works">How it works</a><a href="#curriculum">Curriculum</a><Link href="/account">Sign in</Link></div><span>Full foundation path · 2026</span></footer>
  </>
}
