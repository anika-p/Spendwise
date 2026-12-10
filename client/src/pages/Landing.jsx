// Landing.jsx: explains SpendWise to visitors before they create an account.
import { Link } from "react-router-dom";
import { ArrowRight, ChartNoAxesCombined, ShieldCheck, Target, WalletCards } from "lucide-react";

function Landing() {
  return <main className="landing-page">
    <section className="landing-hero">
      <div className="landing-copy"><p className="eyebrow">A CLEARER VIEW OF YOUR MONEY</p>
        <h1>Make every rupee <span>make sense.</span></h1>
        <p>Track income and expenses, understand your habits, and plan for what matters with one private, easy-to-use workspace.</p>
        <div className="landing-actions"><Link className="btn btn-primary" to="/register">Create free account <ArrowRight size={18} /></Link>
          <Link className="landing-login" to="/login">I already have an account</Link></div>
      </div>
      <div className="landing-art" aria-hidden="true"><div className="landing-art-icon"><ChartNoAxesCombined size={56} /></div>
        <div className="landing-note note-one"><span>Monthly spending</span><strong>Know where it goes</strong></div>
        <div className="landing-note note-two"><span>Your goals</span><strong>See progress clearly</strong></div>
      </div>
    </section>
    <section className="landing-features" aria-label="SpendWise features">
      <article><span className="feature-icon"><WalletCards /></span><h2>All your spending</h2><p>Record income and expenses, search history, and keep separate account balances.</p></article>
      <article><span className="feature-icon"><ChartNoAxesCombined /></span><h2>Insights that help</h2><p>See category charts, monthly comparisons, and budget alerts at a glance.</p></article>
      <article><span className="feature-icon"><Target /></span><h2>Plans you can follow</h2><p>Set monthly category budgets, savings goals, and repeating transactions.</p></article>
      <article><span className="feature-icon"><ShieldCheck /></span><h2>Private by account</h2><p>Your sign-in protects your data, and transactions stay separated by user.</p></article>
    </section>
    <footer className="landing-footer">SpendWise · A personal finance tracker built for better money habits.</footer>
  </main>;
}

export default Landing;
