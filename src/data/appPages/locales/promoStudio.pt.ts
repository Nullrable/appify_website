import type { AppPageLocale } from '../types';

const locale: AppPageLocale = {
  description:
    'Faça vídeos de divulgação e capturas de tela da App Store no seu navegador. 8 designs de curta-metragem, 13 conjuntos de capturas, 14 tamanhos exatos de exportação e nenhum upload.',
  longDescription:
    'O Promo Studio é um criador de vídeos de divulgação e capturas de tela para lojas de app que roda no seu navegador, sem nada para instalar. Ele parte de um modelo, não de uma linha do tempo vazia: 8 designs de curta-metragem, cada um em vertical e em horizontal, e 13 conjuntos de capturas para App Store e Google Play. Layout, estilo das legendas e ritmo de corte já vêm definidos, então o que você faz é colocar seus clipes e reescrever os textos. Os tamanhos das lojas são cobertos por inteiro — iPhone de 6,1" a 6,9", os dois iPads, celulares Android, tablets, TV e relógio — e um projeto guarda o conjunto iOS e o do Google Play ao mesmo tempo, então o mesmo trabalho chega às duas lojas. O filme exporta em MP4 (H.264), MP4 H.265, MOV, MKV ou WebM; um conjunto de capturas exporta como um zip de PNGs, um arquivo por página. Nenhum dos dois leva marca d\'água. Editar não exige conta, e seus projetos ficam no seu próprio navegador: o editor, a renderização e a exportação rodam na sua máquina, e o serviço não tem endpoint de upload para o seu trabalho, então não guarda cópia dele. Login só importa na hora de exportar, porque o arquivo final pertence à conta que o produziu. O plano gratuito dá uma exportação por dia, contada no fuso do seu navegador; Pro Mensal e Pro Anual tiram o limite enquanto o plano estiver ativo, e Pro Vitalício é um pagamento único que nunca expira. Modelos, edição e prévias são gratuitos de qualquer forma.',
  features: {
    'promo-film-templates': {
      title: 'Modelos de vídeo promocional',
      description:
        'Oito designs de curta-metragem, cada um em vertical e em horizontal. Layout, estilo das legendas e ritmo de corte já vêm prontos, então você coloca seus clipes e reescreve os textos.',
    },
    'app-store-screenshots': {
      title: 'Conjuntos de capturas de tela para lojas',
      description:
        'Treze conjuntos de capturas para App Store e Google Play. Escolha um, coloque suas telas dentro das molduras de celular e ajuste o título, as cores e o fundo.',
    },
    'exact-export-sizes': {
      title: 'Tamanhos exatos das lojas',
      description:
        'Todos os tamanhos estão cobertos: iPhone de 6,1" a 6,9", os dois iPads, celulares Android, tablets, TV e relógio. Um projeto guarda os dois conjuntos, então o mesmo trabalho chega às duas lojas.',
    },
    'device-mockups': {
      title: 'Molduras de dispositivo',
      description:
        'Dez molduras para colocar suas capturas, incluindo o layout sem borda e o sem moldura nenhuma. Trocar de moldura não perde o arranjo que você já montou.',
    },
    'brand-and-copy': {
      title: 'Marca e texto',
      description:
        'Dezesseis fontes, suas próprias cores e legendas que você pode re-temar. A música licenciada vem com os modelos, então o filme nunca carrega uma faixa que você não tem direito de usar.',
    },
    'local-first': {
      title: 'Tudo fica no seu aparelho',
      description:
        'O editor, a renderização e a exportação rodam no seu navegador. Imagens, vídeo e música são lidos do seu aparelho, e o arquivo pronto é gravado nele.',
    },
  },
  faqs: [
    {
      question: 'Preciso de conta para exportar?',
      answer:
        'Para editar, não. Você abre um modelo e trabalha nele pelo tempo que quiser. Exportar pede login, porque o filme final pertence à conta em que foi feito. Entrar com o Google resolve.',
    },
    {
      question: 'Quais formatos de arquivo posso exportar?',
      answer:
        'Os filmes saem em MP4 (H.264), MP4 H.265, MOV, MKV ou WebM. MP4 é o padrão, porque redes sociais, clientes de e-mail e apresentações aceitam sem converter. Um conjunto de capturas sai como um zip de PNGs, um arquivo por página.',
    },
    {
      question: 'Meus arquivos são enviados para algum lugar?',
      answer:
        'Não. Não existe endpoint de upload para o seu trabalho, então o servidor não guarda nenhuma cópia. Seus projetos vivem no seu navegador, o que também quer dizer que eles não vão com você para outro aparelho.',
    },
    {
      question: 'Quantas exportações eu tenho no plano gratuito?',
      answer:
        'Uma por dia, contada no fuso horário do seu navegador. Pro Mensal e Pro Anual tiram o limite enquanto o plano estiver ativo, e Pro Vitalício é um pagamento único que nunca expira. Modelos, edição e prévias são gratuitos de qualquer forma.',
    },
    {
      question: 'A exportação vem com marca d\'água?',
      answer:
        'Não. Nada é carimbado no filme ou nas capturas. O arquivo que você baixa carrega só o que você colocou nele — sem marca d\'água para recortar e sem etiqueta de conta no canto.',
    },
    {
      question: 'Preciso ter experiência com edição de vídeo?',
      answer:
        'Não. O modelo já traz layout, estilo das legendas e tempo, então não há nada a construir do zero. Se você nunca fez um vídeo de divulgação, comece por um dos designs prontos e troque o texto e as imagens.',
    },
  ],
};

export default locale;
