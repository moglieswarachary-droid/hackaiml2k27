import { Link } from 'react-router-dom';
import { ArrowUpRight, Mail, MapPin } from 'lucide-react';
import { useEvent } from '../context/EventContext';
import { ZeroOneLogo } from './ZeroOneLogo';

const GOOGLE_MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=Kuppam+Engineering+College+AK+Block+Kuppam+Andhra+Pradesh';

export function Footer() {
  const { config } = useEvent();

  return (
    <footer className="border-t border-white/10 bg-[#997E67] text-[#A6ABB1]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <ZeroOneLogo />
            <p className="mt-4 font-mono-tech text-xs font-bold tracking-widest text-[#C6FF45]">
              BEYOND THE BINARY.
            </p>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[#A6ABB1]">
              ZERO-ONE HACKATHON — National Level Hackathon hosted by the Department of CSE (Artificial Intelligence &amp; Machine Learning), Kuppam Engineering College.
            </p>
            <div className="mt-5 space-y-2 text-xs text-[#F5F3EC]/85">
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C6FF45]" />
                <span>AK BLOCK, Kuppam Engineering College, Kuppam, Andhra Pradesh, India</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 shrink-0 text-[#596BFF]" />
                <span>
                  {config?.officialEmail && !config.officialEmail.startsWith('[')
                    ? config.officialEmail
                    : 'Details announced soon'}
                </span>
              </div>
              <a
                href={GOOGLE_MAPS_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 pt-1 font-mono-tech text-[11px] font-semibold text-[#C6FF45] hover:underline"
              >
                Directions to AK BLOCK <ArrowUpRight className="h-3 w-3" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-mono-tech text-[11px] font-semibold uppercase tracking-widest text-[#F5F3EC]">
              Hackathon
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/about" className="hover:text-[#C6FF45]">About ZERO-ONE</Link></li>
              <li><Link to="/tracks" className="hover:text-[#C6FF45]">12 Innovation Tracks</Link></li>
              <li><Link to="/schedule" className="hover:text-[#C6FF45]">Event Schedule</Link></li>
              <li><Link to="/prizes" className="hover:text-[#C6FF45]">Prize Pool</Link></li>
              <li><Link to="/sponsors" className="hover:text-[#C6FF45]">Sponsors</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono-tech text-[11px] font-semibold uppercase tracking-widest text-[#F5F3EC]">
              Participation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/register" className="hover:text-[#C6FF45]">Register Now</Link></li>
              <li><Link to="/committee" className="hover:text-[#C6FF45]">Organizing Committee</Link></li>
              <li><Link to="/faq" className="hover:text-[#C6FF45]">FAQ</Link></li>
              <li><Link to="/contact" className="hover:text-[#C6FF45]">Contact &amp; Venue</Link></li>
              <li><Link to="/login" className="text-[#A6ABB1]/80 hover:text-[#F5F3EC]">Participant / Staff Portal</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/8 pt-6 font-mono-tech text-[11px] text-[#A6ABB1]/70 sm:flex-row sm:items-center">
          <span>
            © {new Date().getFullYear()} Kuppam Engineering College — CSE (AI &amp; ML).
          </span>
          <span>ZERO-ONE // AK BLOCK // KUPPAM, AP</span>
        </div>
      </div>
    </footer>
  );
}
