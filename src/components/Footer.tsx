import Link from "next/link";
import Image from "next/image";

export default function Footer() {
  return (
    <footer className="border-t border-gray-100 bg-gray-50">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <Image src="/logo.svg" alt="ANS — Australia Network Services" width={133} height={40} />
            <p className="mt-3 text-sm leading-relaxed text-gray-500">
              Connecting skilled professionals with opportunities in Australia. Visa guidance and job
              matching in one simple journey.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-10 text-sm">
            <div>
              <h3 className="mb-3 font-semibold text-ink">Services</h3>
              <ul className="space-y-2 text-gray-500">
                <li><Link href="/visa-check" className="hover:text-brand-600">Free Visa Check</Link></li>
                <li><Link href="/booking" className="hover:text-brand-600">Book a Meeting</Link></li>
                <li><Link href="/employers" className="hover:text-brand-600">Employer Directory</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="mb-3 font-semibold text-ink">Company</h3>
              <ul className="space-y-2 text-gray-500">
                <li><Link href="/contact" className="hover:text-brand-600">Contact</Link></li>
              </ul>
            </div>
          </div>
        </div>
        <div className="mt-10 border-t border-gray-200 pt-6 text-xs text-gray-400">
          <p>
            © {new Date().getFullYear()} ANS — Australia Network Services. Visa check results are a
            general guide only and do not constitute immigration advice. An accurate assessment
            requires a consultation with a professional.
          </p>
        </div>
      </div>
    </footer>
  );
}
