import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { Card, Container } from '../components/ui';

export function LegalPage({ title, lastUpdated, sections = [] }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FF]">
      <Navbar />
      <main className="flex-1 py-14">
        <Container className="max-w-3xl">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2555E8] hover:underline mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
          <Card className="p-8 sm:p-10 space-y-6">
            <div>
              <h1 className="text-3xl font-extrabold text-[#172554]">{title}</h1>
              <p className="text-xs text-[#64748B] mt-2">Last updated: {lastUpdated}</p>
            </div>
            <div className="space-y-5">
              {sections.map((sec) => (
                <section key={sec.heading} className="space-y-2">
                  <h2 className="text-lg font-bold text-[#172554]">{sec.heading}</h2>
                  <p className="text-sm text-[#475569] leading-relaxed">{sec.body}</p>
                </section>
              ))}
            </div>
          </Card>
        </Container>
      </main>
      <Footer />
    </div>
  );
}
