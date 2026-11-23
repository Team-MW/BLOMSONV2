import { useEffect, useRef, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { MENU } from '../data/menu'
import './Carte.css'

const Flower = () => <span className="mc-flower" aria-label="fait maison" title="Fait maison">✿</span>

function Item({ item, compact }) {
    return (
        <li className={`mc-item ${compact ? 'mc-item--compact' : ''}`}>
            <div className="mc-item__head">
                <h4 className="mc-item__name">
                    {item.name}
                    {item.spicy && <span className="mc-item__spicy" title="Épicé"> 🌶</span>}
                    {item.home && <> <Flower /></>}
                </h4>
                <span className="mc-item__dots" aria-hidden="true" />
                <span className="mc-item__price">{item.price}</span>
            </div>
            {item.tag && <span className={`mc-tag mc-tag--${item.tag.replace(/\s/g, '-').replace('œ', 'oe')}`}>{item.tag}</span>}
            {item.desc && <p className="mc-item__desc">{item.desc}</p>}
        </li>
    )
}

function Group({ group }) {
    return (
        <div className={`mc-group ${group.highlight ? 'mc-group--highlight' : ''}`}>
            <div className="mc-group__head">
                <h3 className="mc-group__title">{group.title}</h3>
                {group.kicker && <span className="mc-group__kicker">{group.kicker}</span>}
            </div>
            {group.intro && <p className="mc-group__intro">{group.intro}</p>}
            <ul className={`mc-list ${group.compact ? 'mc-list--compact' : ''}`}>
                {group.items.map(item => <Item key={item.name} item={item} compact={group.compact} />)}
            </ul>
            {group.note && <p className="mc-group__note">{group.note}</p>}
        </div>
    )
}

function Formule({ f }) {
    return (
        <article className={`mc-formule ${f.signature ? 'mc-formule--signature' : ''}`}>
            {f.signature && <span className="mc-formule__badge">✿ Notre formule signature</span>}
            <div className="mc-formule__head">
                <h3>{f.name}</h3>
                <span className="mc-formule__price">{f.price}<small> €</small></span>
            </div>
            <span className="mc-formule__when">{f.when}</span>
            <p className="mc-formule__pitch">{f.pitch}</p>
            <ul className="mc-formule__list">
                {f.items.map((it, i) => (
                    <li key={it.name}>
                        <span className="mc-formule__plus">{i === 0 ? '•' : '+'}</span>
                        <div>
                            <strong>{it.name}</strong>
                            {it.desc && <span>{it.desc}</span>}
                        </div>
                    </li>
                ))}
            </ul>
            {f.extra && <p className="mc-formule__extra">{f.extra}</p>}
        </article>
    )
}

export default function Carte() {
    const [active, setActive] = useState(MENU[0].id)
    const tabsRef = useRef(null)
    const clickLock = useRef(false)

    useEffect(() => { window.scrollTo(0, 0) }, [])

    // Scroll-spy : met en évidence la catégorie visible
    useEffect(() => {
        const observer = new IntersectionObserver(
            entries => {
                if (clickLock.current) return
                const visible = entries.filter(e => e.isIntersecting)
                if (visible.length) setActive(visible[0].target.id)
            },
            { rootMargin: '-140px 0px -60% 0px' }
        )
        MENU.forEach(s => {
            const el = document.getElementById(s.id)
            if (el) observer.observe(el)
        })
        return () => observer.disconnect()
    }, [])

    // Garde l'onglet actif visible dans la barre horizontale
    useEffect(() => {
        const tab = tabsRef.current?.querySelector(`[data-id="${active}"]`)
        tab?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
    }, [active])

    const goTo = id => {
        setActive(id)
        clickLock.current = true
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        setTimeout(() => { clickLock.current = false }, 800)
    }

    return (
        <>
            <Helmet>
                <title>La Carte | Blossom Coffee & Brunch Toulouse</title>
                <meta name="description" content="La carte complète de Blossom Coffee & Brunch à Saint-Sernin, Toulouse : formules brunch, pancakes maison, brioche perdue, lattes signature et boissons fraîches." />
            </Helmet>

            <main className="mc">
                <header className="mc-hero">
                    <img src="/logo-blossom.png" alt="Blossom Coffee & Brunch" className="mc-hero__logo" />
                    <p className="mc-hero__sub">Coffee & Brunch · Saint-Sernin</p>
                    <div className="mc-hero__chips">
                        <span><Flower /> = fait maison, ici, par notre équipe</span>
                        <span>Pains & brioches des Frères Chapelier</span>
                        <span>Service en continu</span>
                    </div>
                </header>

                <nav className="mc-tabs" ref={tabsRef} aria-label="Catégories de la carte">
                    {MENU.map(s => (
                        <button
                            key={s.id}
                            data-id={s.id}
                            type="button"
                            className={`mc-tab ${active === s.id ? 'mc-tab--active' : ''}`}
                            onClick={() => goTo(s.id)}
                        >
                            {s.nav}
                        </button>
                    ))}
                </nav>

                <div className="mc-body">
                    {MENU.map(section => (
                        <section key={section.id} id={section.id} className={`mc-section mc-section--${section.id}`}>
                            <div className="mc-section__head">
                                <h2>{section.title}</h2>
                                {section.subtitle && <p>{section.subtitle}</p>}
                            </div>

                            {section.formules ? (
                                <div className="mc-formules">
                                    {section.formules.map(f => <Formule key={f.name} f={f} />)}
                                </div>
                            ) : (
                                <div className="mc-groups">
                                    {section.groups.map(g => <Group key={g.title} group={g} />)}
                                </div>
                            )}
                        </section>
                    ))}

                    <footer className="mc-foot">
                        <p>Service en continu · prix nets TTC en euros · service compris</p>
                        <p>Liste des allergènes disponible sur demande</p>
                        <p><span className="mc-item__spicy">🌶</span> = épicé</p>
                        <a href="/carte.pdf" download="Carte-Blossom-Coffee.pdf" className="mc-foot__pdf">Télécharger la carte en PDF</a>
                    </footer>
                </div>
            </main>
        </>
    )
}
