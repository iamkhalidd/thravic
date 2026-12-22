import { ChevronDown } from 'lucide-react';
import { faqs } from './content';

// Native <details>, so the answers open without JavaScript and stay findable with Ctrl+F.
export default function FaqList() {
    return (
        <div className="lp-faq">
            {faqs.map((item, i) => (
                <details key={item.q} open={i === 0}>
                    <summary>{item.q}<ChevronDown size={20} aria-hidden="true" /></summary>
                    <p>{item.a}</p>
                </details>
            ))}
        </div>
    );
}

export function faqStructuredData() {
    return {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map(item => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: { '@type': 'Answer', text: item.a },
        })),
    };
}
