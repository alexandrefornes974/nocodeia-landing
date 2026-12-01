// Modelos de site com empresas fictícias (só em português), em site/modelos/<slug>/ (páginas estáticas, com noindex).
// Usado pela galeria /modelos/ (_paginas/build.mjs) e pela aba "Site" da home (_home/build.mjs).
// Capas: site/modelos/img/<slug>.jpg (print 1280x800) e <slug>-mini.jpg (560x350, para a home).
export const MODELOS = [
  { slug: 'atelie-pata-feliz', nome: 'Ateliê Pata Feliz', ramo: 'Banho e tosa', titulo: 'Banho e tosa com agendamento pelo WhatsApp',
    texto: 'Título recheado de foto, espuma que sai com o dedo e um agendamento em que a pessoa escolhe o pet, o serviço e o porte e a mensagem sai pronta no WhatsApp.' },
  { slug: 'cantina-nonna-lia', nome: 'Cantina Nonna Lia', ramo: 'Restaurante', titulo: 'Pizzaria com reserva e pedido para casa',
    texto: 'Foto em tela cheia, aviso de aberto ou fechado na hora, cardápio com preços e uma comanda que monta a reserva ou o pedido e manda pelo WhatsApp.' },
  { slug: 'cantina-nonna-lia-classica', nome: 'Cantina Nonna Lia, versão clássica', ramo: 'Restaurante', titulo: 'Cantina clássica: a lasanha se monta na rolagem',
    texto: 'O mesmo restaurante com outro estilo: a palavra "Nonna" com a lasanha por dentro, a lasanha montada camada por camada e a comanda de reserva e pedido.' },
  { slug: 'sorriso-vivo', nome: 'Sorriso Vivo Odontologia', ramo: 'Saúde', titulo: 'Clínica odontológica que explica antes de marcar',
    texto: 'Tratamentos explicados em linguagem simples, como é a primeira consulta, quem cuida do paciente e a marcação com a mensagem já escrita no WhatsApp.' },
];
