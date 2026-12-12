// Carte Blossom Coffee & Brunch — Saint-Sernin
// ✿ = fait maison. tag: 'signature' | 'coup de cœur' | 'best-seller'

export const MENU = [
    {
        id: 'formules',
        nav: 'Formules',
        title: 'Nos formules',
        subtitle: 'Tout est inclus, il n’y a plus qu’à choisir',
        formules: [
            {
                name: 'Petit-déj’',
                price: '6,99',
                when: 'Tous les jours · de 9h à 11h',
                pitch: 'Le réveil gourmand, sucré et pétillant.',
                items: [
                    { name: 'Croissant pur beurre' },
                    { name: 'Expresso' },
                    { name: 'Thé glacé maison ou limonade maison au choix', desc: 'Limonades : rose & cerise · fraise & basilic · pastèque' },
                ],
                extra: 'Envie de salé ? Ajoutez œufs brouillés, bacon ou saumon pour +6,99 €',
            },
            {
                name: 'Lunch',
                price: '13,90',
                when: 'Du lundi au vendredi · le midi',
                pitch: 'La pause déjeuner chaude et réconfortante.',
                items: [
                    { name: 'Velouté du moment', desc: 'Une recette de saison, servie bien chaude' },
                    { name: 'Grilled cheese', desc: 'Doré et croustillant, fromage fondant' },
                ],
            },
            {
                name: 'Le Brunch',
                price: '26,50',
                when: 'Tous les jours',
                pitch: 'Le grand moment Blossom : chaud, frais, salé et sucré.',
                signature: true,
                items: [
                    { name: 'Boisson chaude', desc: 'Cappuccino ou chocolat chaud' },
                    { name: 'Boisson fraîche', desc: 'Thé glacé maison ou limonade maison au choix' },
                    { name: 'Toast avocado', desc: 'Pain au levain, houmous de betterave maison, avocat, feta & framboises' },
                    { name: 'Brioche perdue aux fruits de saison', desc: 'Crémeux mascarpone vanille maison, brisures de spéculoos' },
                ],
            },
        ],
    },
    {
        id: 'sale',
        nav: 'Salé',
        title: 'Salé',
        groups: [
            {
                title: 'Clubs & toasts',
                items: [
                    { name: 'Club Tajine', price: '15,50', home: true, tag: 'signature', desc: 'Bœuf effiloché maison, confit 4 h aux épices douces du tajine, jus réduit, brioche moelleuse.' },
                    { name: 'Club Chicken Spicy', price: '14,50', home: true, desc: 'Poulet croustillant façon Korean Fried Chicken, coleslaw maison, brioche moelleuse.' },
                    { name: 'Toast Avocado Framboise', price: '12,00', home: true, desc: 'Pain au levain, houmous de betterave maison, avocat, feta & framboises fraîches.' },
                ],
                note: 'Suppléments : bacon de bœuf +3,50 · saumon fumé +2,50 · œuf au plat +1,50',
            },
            {
                title: 'Pancakes salés',
                kicker: 'Pâte maison au yaourt grec',
                items: [
                    { name: 'Saumon ou Bacon', price: '14,50', home: true, tag: 'coup de cœur', desc: 'Pancakes maison ultra-moelleux au yaourt grec, saumon fumé ou bacon de bœuf croustillant, 2 œufs au plat, oignons frits, grenade, filet de sirop d’érable.' },
                ],
            },
            {
                title: 'Petite faim',
                items: [
                    { name: 'Œufs turcs · Çilbir', price: '9,50', home: true, desc: 'Œuf poché, yaourt grec à l’ail et à l’aneth, chili oil maison, pain au levain toasté.' },
                    { name: 'Velouté de champignons', price: '5,00', home: true, desc: 'Soupe maison de champignons, servie avec du pain au levain.' },
                ],
            },
        ],
    },
    {
        id: 'sucre',
        nav: 'Sucré',
        title: 'Sucré',
        groups: [
            {
                title: 'Pancakes sucrés',
                kicker: 'Pâte maison au yaourt grec',
                items: [
                    { name: 'Pistache & fleur d’oranger', price: '12,50', home: true, tag: 'signature', desc: 'Fruits rouges, crémeux mascarpone vanille maison, coulis à la fleur d’oranger, pistaches concassées.' },
                    { name: 'Cacahuète & spéculoos', price: '10,50', home: true, desc: 'Crème de peanut butter maison, spéculoos, banane, crémeux mascarpone vanille maison ou Nutella.' },
                    { name: 'Fruits de saison', price: '10,50', home: true, desc: 'Fruits frais du moment, crémeux mascarpone vanille maison, spéculoos concassés.' },
                    { name: 'Crumble aux pommes', price: '10,50', home: true, desc: 'Pommes fondantes à la cannelle, crémeux mascarpone vanille maison, crumble croustillant.' },
                    { name: 'Coco & lait concentré', price: '10,50', home: true, desc: 'Crème de coco, lait concentré sucré, noix de coco.' },
                ],
            },
            {
                title: 'Brioche perdue',
                items: [
                    { name: 'Crème brûlée', price: '12,00', home: true, tag: 'coup de cœur', desc: 'Brioche dorée, crème brûlée maison caramélisée minute, fruits rouges.' },
                    { name: 'Fruits de saison', price: '8,90', home: true, desc: 'Fruits du moment, crémeux mascarpone vanille maison, noisettes torréfiées.' },
                    { name: 'Baklava', price: '8,90', home: true, desc: 'Pâte filo, sirop à la fleur d’oranger maison, pistaches, fruits du moment.' },
                ],
                note: 'Nos brioches contiennent lait, œufs et cannelle.',
            },
            {
                title: 'Croffles & crêpes',
                items: [
                    { name: 'Croffle caramel beurre salé', price: '7,90', home: true, desc: 'Coulis Nella, crémeux mascarpone maison, banane.' },
                    { name: 'Croffle Nutella banane', price: '7,90', home: true, desc: 'Nutella, banane, crémeux mascarpone maison.' },
                ],
            },
            {
                title: 'Notre vitrine',
                kicker: 'Faite maison chaque matin',
                highlight: true,
                intro: 'Gâteaux, tartes et douceurs préparés ici tous les matins, différents chaque jour. Demandez-nous les pâtisseries du jour.',
                compact: true,
                items: [
                    { name: 'Cookie 3 chocolats', price: '3,20', tag: 'best-seller' },
                    { name: 'Cake citron', price: '3,90' },
                    { name: 'Brownie matcha', price: '4,00' },
                    { name: 'Cake du jour', price: '5,50' },
                ],
            },
        ],
    },
    {
        id: 'lattes',
        nav: 'Lattes & cafés',
        title: 'Lattes & cafés',
        groups: [
            {
                title: 'Lattes',
                kicker: 'Recettes maison',
                items: [
                    { name: 'Ube Latte', price: '6,00', tag: 'signature', desc: 'Le latte violet des Philippines : igname violette, lait, vanille.' },
                    { name: 'Matcha fraise / vanille / cinnamon', price: '5,00', desc: 'Matcha, lait texturé, purée de fraise, vanille ou cinnamon.' },
                    { name: 'Pistache & fleur d’oranger', price: '5,50', home: true, desc: 'Crème de pistache, fleur d’oranger, lait texturé, espresso.' },
                    { name: 'Golden Latte', price: '4,80', home: true, desc: 'Curcuma, purée de gingembre, cannelle, miel.' },
                    { name: 'Chai Latte', price: '4,80', desc: 'Mélange d’épices, lait texturé, cannelle.' },
                    { name: 'Cinnamon Latte', price: '5,00', home: true, desc: 'Sirop cannelle maison & érable, lait texturé, espresso.' },
                    { name: 'Peanut Latte', price: '5,00', home: true, desc: 'Crème de peanut butter maison, lait texturé, espresso, vanille.' },
                ],
                note: 'Lait d’avoine ou de coco +0,50',
            },
            {
                title: 'Cafés & chocolats',
                compact: true,
                items: [
                    { name: 'Expresso · allongé', price: '2,00' },
                    { name: 'Double expresso', price: '3,20' },
                    { name: 'Cappuccino', price: '4,00' },
                    { name: 'Chocolat viennois', price: '4,50' },
                    { name: 'Chocolat Belle-Hélène', price: '5,00' },
                ],
            },
        ],
    },
    {
        id: 'frais',
        nav: 'Boissons fraîches',
        title: 'Boissons fraîches',
        groups: [
            {
                title: 'Milkshakes & smoothies',
                items: [
                    { name: 'Spéculoos Lover', price: '6,99', desc: 'Vanille, lait, spéculoos.' },
                    { name: 'Peanut Butter', price: '6,99', home: true, desc: 'Peanut butter, vanille, lait.' },
                    { name: 'Smoothie Sunset', price: '6,00' },
                    { name: 'Smoothie fraise banane', price: '6,00' },
                ],
            },
            {
                title: 'Thés & fraîcheur',
                items: [
                    { name: 'Jardin de Saint-Sernin', price: '4,50', desc: 'Thé vert, framboise, violette, mauve.' },
                    { name: 'Souffle du Dragon', price: '4,50', desc: 'Thé noir, agrumes, épices, pomme, poivre rose.' },
                    { name: 'Limonade maison', price: '4,00', home: true, desc: 'Rose & cerise · Fraise & basilic · Pastèque' },
                    { name: 'Thé glacé maison', price: '4,00', home: true },
                    { name: 'Jus d’orange pressé', price: '4,50' },
                ],
            },
        ],
    },
]
