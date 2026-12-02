import Link from "next/link";
import { isTodo, site, type Todo } from "@/data/site";
import { Logo } from "./Logo";

const link = "link-trace text-body-s text-graphite transition-colors duration-300 hover:text-ink";

function Fact({ value, href }: { value: string | Todo; href?: string }) {
  if (isTodo(value))
    return (
      <span className="font-mono text-mono-tag uppercase text-ash" title="Placeholder until the client confirms it">
        [TODO: {value.todo}]
      </span>
    );
  return href ? (
    <a href={href} className={link}>
      {value}
    </a>
  ) : (
    <>{value}</>
  );
}

const heading = "font-mono text-mono-label uppercase text-ash";

/** Footer: logo, links, contact. */
export function Footer() {
  return (
    <footer className="border-t border-mist bg-paper text-ink">
      <div className="shell py-16 md:py-24">
        <div className="grid gap-12 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-5">
            <Link href="/" aria-label="Million Circuits, home" className="inline-block">
              <Logo width={224} />
            </Link>
            <p className="mt-6 max-w-[34ch] text-body text-graphite">{site.role}</p>
          </div>

          <nav aria-label="Footer" className="md:col-span-2">
            <h2 className={heading}>Site</h2>
            <ul className="mt-4 grid gap-2">
              {site.nav.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className={link}>
                    {n.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/contact" prefetch={false} className={link}>
                  Get a quote
                </Link>
              </li>
            </ul>
          </nav>

          <div className="md:col-span-2">
            <h2 className={heading}>Legal</h2>
            <ul className="mt-4 grid gap-2">
              {site.legal.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className={link}>
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className={heading}>Contact</h2>
            <dl className="mt-4 grid gap-2 text-body-s text-graphite">
              {(
                [
                  ["E-mail", site.contact.email, "mailto:"],
                  ["Phone", site.contact.phone, "tel:"],
                  ["Hours", site.contact.hours, ""],
                ] as const
              ).map(([k, v, scheme]) => (
                <div key={k}>
                  <dt className="sr-only">{k}</dt>
                  <dd>
                    <Fact value={v} href={scheme && !isTodo(v) ? scheme + v.replace(/s/g, "") : undefined} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-mist pt-8">
          <p className="font-mono text-mono-label uppercase text-ash">© {new Date().getFullYear()} Million Circuits</p>
          <p className="max-w-[48rem] text-body-s text-ash">
            HP, Dell, Cisco and Western Digital are trademarks of their owners, named to describe the hardware we sell. We are not affiliated with or endorsed by
            them.
          </p>
        </div>
      </div>
    </footer>
  );
}
