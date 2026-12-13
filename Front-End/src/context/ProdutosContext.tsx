import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from 'react';
import produtoService from '../services/produtoService';

import casquinhaMorangoEspaco from '../assets/Casquinha de Morango no Espaço.png';
import coneChocolateVortice from '../assets/Cone de Chocolate no Vórtice Cósmico.png';
import conePistacheGalaxia from '../assets/Cone de Pistache na Galáxia.png';
import coneSorveteOrbita from '../assets/Cone de Sorvete em Órbita Cósmica.png';

import sundaePistacheLua from '../assets/Sundae de pistache sob a lua.png';
import sundaeCarameloAnel from '../assets/Sundae de caramelo com anel dourado.png';
import sundaeChocolateBuracoNegro from '../assets/Sundae de chocolate sob um buraco negro.png';
import sundaeMorangoSupernova from '../assets/Sundae de morango diante da supernova.png';

import milkshakeBaunilhaGalactico from '../assets/Milkshake galáctico de baunilha.png';
import milkshakePacocaFoguete from '../assets/Milkshake cósmico de paçoca e foguete retrô.png';
import milkshakeChocolateBuracoNegro from '../assets/Milkshake de chocolate diante do buraco negro.png';
import milkshakeMorangoSupernova from '../assets/Milkshake de morango sob uma supernova.png';

import acaiMorangoBanana from '../assets/Açaí cósmico com morango e banana.png';
import acaiQuatroCoberturas from '../assets/Açaí cósmico com quatro coberturas.png';
import acaiFamiliaCincoCoberturas from '../assets/Açaí família com cinco coberturas cósmicas.png';
import acaiMorangoBananaGranola from '../assets/Açaí galáctico com morango, banana e granola.png';

import picoleMaracujaEclipse from '../assets/Picolé de maracujá sob eclipse dourado.png';
import picoleKiwiHortela from '../assets/Picolé cósmico de kiwi e hortelã (2).png';
import picoleFrutasAuroras from '../assets/Picolé de frutas sob auroras cósmicas.png';
import picoleMangaMaracuja from '../assets/Picolé de manga e maracujá cósmico.png';

export interface Produto {
  id: number;
  nome: string;
  descricao: string;
  descricaoLonga?: string;
  preco: string;
  imagem: string;
  alt: string;
}

export interface Categoria {
  id: string;
  titulo: string;
  subtitulo: string;
  itens: Produto[];
}

export interface NovoProdutoInput {
  nome: string;
  preco: string;
  categoriaId: string;
  descricao: string;
  descricaoLonga?: string;
  imagemBase64?: string;
}

interface ProdutosContextType {
  categorias: Categoria[];
  adicionarProduto: (novo: NovoProdutoInput) => Promise<void>;
  removerProduto: (categoriaId: string, produtoId: number) => Promise<void>;
}

const CATEGORIAS_INICIAIS: Categoria[] = [
  {
    id: 'massa',
    titulo: '🍦 Massa',
    subtitulo: '4 sabores',
    itens: [
      {
        id: 1,
        nome: 'Baunilha Estelar',
        descricao: 'Madagascar com fava natural',
        descricaoLonga:
          'Massa artesanal preparada com infusão lenta de favas puras de baunilha de Madagascar e creme fresco batido em baixa temperatura. Apresenta textura aveludada, pontinhos reais da fava e doçura equilibrada que derrete suavemente no paladar.',
        preco: 'R$ 14,90',
        imagem: coneSorveteOrbita,
        alt: 'Baunilha Estelar',
      },
      {
        id: 2,
        nome: 'Chocolate Buraco Negro',
        descricao: '70% cacau intenso',
        descricaoLonga:
          'Receita densa e envolvente feita com blend de cacau 70% de origem e chocolate belga meio amargo. Possui notas profundas de torra, finalização cremosa e intensidade marcante para os verdadeiros exploradores do chocolate.',
        preco: 'R$ 16,90',
        imagem: coneChocolateVortice,
        alt: 'Chocolate Buraco Negro',
      },
      {
        id: 3,
        nome: 'Morango Supernova',
        descricao: 'Fresco com pedaços',
        descricaoLonga:
          'Sorvete cremoso elaborado com morangos frescos selecionados no ponto ideal de maturação, combinado com redução artesanal da própria fruta e pedaços suculentos distribuídos por toda a massa.',
        preco: 'R$ 15,90',
        imagem: casquinhaMorangoEspaco,
        alt: 'Morango Supernova',
      },
      {
        id: 4,
        nome: 'Pistache de Andrômeda',
        descricao: 'Italiano com toque salgado',
        descricaoLonga:
          'Pasta pura de pistaches tostados artesanalmente com um delicado toque de flor de sal para realçar o sabor amendoado. Textura rica, coloração natural e equilíbrio perfeito entre o doce e o salgado.',
        preco: 'R$ 19,90',
        imagem: conePistacheGalaxia,
        alt: 'Pistache Andrômeda',
      },
    ],
  },
  {
    id: 'sundae',
    titulo: '🍨 Sundae',
    subtitulo: '4 sabores',
    itens: [
      {
        id: 5,
        nome: 'Sundae Buraco Negro',
        descricao: 'Chocolate, brownie e calda',
        descricaoLonga:
          'Camadas generosas de sorvete Chocolate Buraco Negro intercaladas com pedaços macios de brownie artesanal de cacau, calda quente de chocolate belga e finalizado com chantilly lunar.',
        preco: 'R$ 18,90',
        imagem: sundaeChocolateBuracoNegro,
        alt: 'Sundae Buraco Negro',
      },
      {
        id: 6,
        nome: 'Sundae Supernova',
        descricao: 'Morango, chantilly e paçoca',
        descricaoLonga:
          'Combinação vibrante de sorvete Morango Supernova com calda rústica de frutas vermelhas, nuvem de chantilly fresco e chuva crocante de paçoca artesanal triturada.',
        preco: 'R$ 18,90',
        imagem: sundaeMorangoSupernova,
        alt: 'Sundae Supernova',
      },
      {
        id: 7,
        nome: 'Sundae Órbita Dourada',
        descricao: 'Caramelo salgado e amendoim',
        descricaoLonga:
          'Base cremosa de Baunilha Estelar envolvida por anéis de caramelo salgado artesanal, amendoim torrado crocante e toque final de flor de sal.',
        preco: 'R$ 19,90',
        imagem: sundaeCarameloAnel,
        alt: 'Sundae Órbita',
      },
      {
        id: 8,
        nome: 'Sundae Pistache Lunar',
        descricao: 'Pistache com calda branca',
        descricaoLonga:
          'Dupla bola de Pistache de Andrômeda banhada em ganache cremosa de chocolate branco, acompanhada de pistaches granulados crocantes e chantilly leve.',
        preco: 'R$ 21,90',
        imagem: sundaePistacheLua,
        alt: 'Sundae Pistache',
      },
    ],
  },
  {
    id: 'milkshake',
    titulo: '🥤 Milk-shake',
    subtitulo: '4 sabores',
    itens: [
      {
        id: 9,
        nome: 'Via Láctea',
        descricao: 'Baunilha com calda de galáxia - 500ml',
        descricaoLonga:
          'Milk-shake ultra cremoso de 500ml batido com Baunilha Estelar e leite integral gelado, servido em copo rajado com calda de chocolate belga e finalizado com chantilly.',
        preco: 'R$ 24,90',
        imagem: milkshakeBaunilhaGalactico,
        alt: 'Shake Via Láctea',
      },
      {
        id: 10,
        nome: 'Buraco Negro',
        descricao: 'Chocolate + Oreo + Nutella - 500ml',
        descricaoLonga:
          'Explosão de 500ml feita com sorvete Chocolate Buraco Negro, biscoitos Oreo triturados na medida certa e borda generosa de creme de avelã Nutella.',
        preco: 'R$ 26,90',
        imagem: milkshakeChocolateBuracoNegro,
        alt: 'Shake Buraco Negro',
      },
      {
        id: 11,
        nome: 'Supernova',
        descricao: 'Morango com leite ninho - 500ml',
        descricaoLonga:
          'Receita especial de 500ml que une o frescor do Morango Supernova com creme aveludado de Leite Ninho, finalizado com poeira estelar de leite em pó.',
        preco: 'R$ 24,90',
        imagem: milkshakeMorangoSupernova,
        alt: 'Shake Supernova',
      },
      {
        id: 12,
        nome: 'Astronauta',
        descricao: 'Doce de leite com paçoca - 500ml',
        descricaoLonga:
          'Milk-shake encorpado de 500ml batido com doce de leite artesanal cremoso e paçoca torrada, trazendo sabor nostálgico com textura de outro planeta.',
        preco: 'R$ 26,90',
        imagem: milkshakePacocaFoguete,
        alt: 'Shake Astronauta',
      },
    ],
  },
  {
    id: 'acai',
    titulo: '💜 Açaí',
    subtitulo: '4 tamanhos',
    itens: [
      {
        id: 13,
        nome: 'Açaí Meteoro 300ml',
        descricao: 'Puro + 2 toppings',
        descricaoLonga:
          'Açaí cremoso batido na hora com xarope de guaraná natural, sem cristais de gelo, na medida individual de 300ml com direito a 2 acompanhamentos à sua escolha.',
        preco: 'R$ 16,90',
        imagem: acaiMorangoBanana,
        alt: 'Açaí Meteoro',
      },
      {
        id: 14,
        nome: 'Açaí Cometa 500ml',
        descricao: 'Puro + 3 toppings',
        descricaoLonga:
          'Porção ideal de 500ml de açaí puro e encorpado, perfeito para combinar frutas frescas, granola cósmica e cremes especiais com até 3 toppings incluídos.',
        preco: 'R$ 22,90',
        imagem: acaiMorangoBananaGranola,
        alt: 'Açaí Cometa',
      },
      {
        id: 15,
        nome: 'Açaí Galáxia 700ml',
        descricao: 'Puro + 4 toppings + calda',
        descricaoLonga:
          'Copo de 700ml montado em camadas intercaladas com até 4 toppings à escolha e calda especial para garantir sabor do topo até a última colherada.',
        preco: 'R$ 28,90',
        imagem: acaiQuatroCoberturas,
        alt: 'Açaí Galáxia',
      },
      {
        id: 16,
        nome: 'Açaí Universo 1 Litro',
        descricao: 'Família + 5 toppings',
        descricaoLonga:
          'Pote tamanho família de 1 litro com açaí cremoso de alta pureza e 5 toppings variados para compartilhar em qualquer missão espacial.',
        preco: 'R$ 39,90',
        imagem: acaiFamiliaCincoCoberturas,
        alt: 'Açaí Universo',
      },
    ],
  },
  {
    id: 'picoles',
    titulo: '🍭 Picolés',
    subtitulo: '4 sabores',
    itens: [
      {
        id: 17,
        nome: 'Aurora',
        descricao: 'Frutas vermelhas e iogurte',
        descricaoLonga:
          'Picolé artesanal mesclado com iogurte natural cremoso e calda intensa de amora, framboesa e morango, equilibrando acidez refrescante e suavidade.',
        preco: 'R$ 9,90',
        imagem: picoleFrutasAuroras,
        alt: 'Aurora',
      },
      {
        id: 18,
        nome: 'Eclipse',
        descricao: 'Chocolate branco e maracujá',
        descricaoLonga:
          'Núcleo tropical de maracujá azedinho envolto por casquinha crocante de chocolate branco belga, criando contraste perfeito entre crocância e frescor.',
        preco: 'R$ 9,90',
        imagem: picoleMaracujaEclipse,
        alt: 'Eclipse',
      },
      {
        id: 19,
        nome: 'Órbita',
        descricao: 'Kiwi, limão e hortelã',
        descricaoLonga:
          'Sorbet ultrarrefrescante feito com polpa natural de kiwi, suco fresco de limão-taiti e folhas de hortelã maceradas na hora.',
        preco: 'R$ 9,90',
        imagem: picoleKiwiHortela,
        alt: 'Órbita',
      },
      {
        id: 20,
        nome: 'Pulsar',
        descricao: 'Manga com maracujá',
        descricaoLonga:
          'Picolé 100% fruta que combina a doçura aveludada da manga palmer madura com o toque cítrico vibrante do maracujá fresco.',
        preco: 'R$ 9,90',
        imagem: picoleMangaMaracuja,
        alt: 'Pulsar',
      },
    ],
  },
];

const IMAGEM_PADRAO_CATEGORIA: Record<string, string> = {
  massa: coneSorveteOrbita,
  sundae: sundaeCarameloAnel,
  milkshake: milkshakeBaunilhaGalactico,
  acai: acaiMorangoBanana,
  picoles: picoleFrutasAuroras,
};

const ProdutosContext = createContext<ProdutosContextType | undefined>(undefined);

function formatarPrecoBRL(valor: string): string {
  const numero = Number(valor);
  if (Number.isNaN(numero)) return 'R$ 0,00';
  return `R$ ${numero.toFixed(2).replace('.', ',')}`;
}

function enriquecerComDescricoesLongas(lista: Categoria[]): Categoria[] {
  const mapaDescricoes = new Map<number, string>();
  for (const cat of CATEGORIAS_INICIAIS) {
    for (const item of cat.itens) {
      if (item.descricaoLonga) {
        mapaDescricoes.set(item.id, item.descricaoLonga);
      }
    }
  }

  return lista.map((cat) => ({
    ...cat,
    itens: cat.itens.map((item) => ({
      ...item,
      descricaoLonga: item.descricaoLonga || mapaDescricoes.get(item.id),
    })),
  }));
}

export function ProdutosProvider({ children }: { children: ReactNode }) {
  const [categorias, setCategorias] = useState<Categoria[]>(() => {
    try {
      const salvo = localStorage.getItem('cg_categorias_menu');
      return salvo
        ? enriquecerComDescricoesLongas(JSON.parse(salvo) as Categoria[])
        : CATEGORIAS_INICIAIS;
    } catch {
      return CATEGORIAS_INICIAIS;
    }
  });

  // Sincroniza produtos cadastrados na API ao carregar a aplicação
  useEffect(() => {
    let ativo = true;

    async function sincronizarProdutosAPI() {
      try {
        const produtosAPI = await produtoService.listar();
        if (!ativo || !Array.isArray(produtosAPI) || produtosAPI.length === 0) {
          return;
        }

        setCategorias((anteriores) => {
          const idsExistentes = new Set(
            anteriores.flatMap((cat) => cat.itens.map((item) => item.id))
          );

          const atualizadas = anteriores.map((cat) => {
            const novosDaCategoria = produtosAPI
              .filter(
                (p) =>
                  p.categoriaId === cat.id &&
                  p.id !== undefined &&
                  !idsExistentes.has(Number(p.id))
              )
              .map((p) => ({
                id: Number(p.id),
                nome: p.nome,
                descricao: p.descricao,
                descricaoLonga: p.descricaoLonga,
                preco: p.preco,
                imagem:
                  p.imagem ||
                  IMAGEM_PADRAO_CATEGORIA[cat.id] ||
                  coneSorveteOrbita,
                alt: p.alt || p.nome,
              }));

            if (novosDaCategoria.length === 0) return cat;

            const itensCombinados = [...cat.itens, ...novosDaCategoria];
            const unidade = cat.id === 'acai' ? 'tamanhos' : 'sabores';

            return {
              ...cat,
              subtitulo: `${itensCombinados.length} ${unidade}`,
              itens: itensCombinados,
            };
          });

          try {
            localStorage.setItem(
              'cg_categorias_menu',
              JSON.stringify(atualizadas)
            );
          } catch {
            // ignora erro de cota
          }

          return atualizadas;
        });
      } catch {
        // Se a API estiver offline, mantém os produtos locais
      }
    }

    sincronizarProdutosAPI();

    return () => {
      ativo = false;
    };
  }, []);

  async function adicionarProduto(novo: NovoProdutoInput): Promise<void> {
    const precoFormatado = formatarPrecoBRL(novo.preco);
    const imagemFinal =
      novo.imagemBase64 ||
      IMAGEM_PADRAO_CATEGORIA[novo.categoriaId] ||
      coneSorveteOrbita;

    let idCriado = Date.now();

    try {
      const criadoAPI = await produtoService.criar({
        nome: novo.nome.trim(),
        descricao: novo.descricao.trim(),
        descricaoLonga: novo.descricaoLonga?.trim() || undefined,
        preco: precoFormatado,
        categoriaId: novo.categoriaId,
        imagem: imagemFinal,
        alt: novo.nome.trim(),
      });

      if (criadoAPI?.id) {
        idCriado = Number(criadoAPI.id);
      }
    } catch {
      // Continua salvando localmente caso a API esteja offline
    }

    const novoItem: Produto = {
      id: idCriado,
      nome: novo.nome.trim(),
      descricao: novo.descricao.trim(),
      descricaoLonga: novo.descricaoLonga?.trim() || undefined,
      preco: precoFormatado,
      imagem: imagemFinal,
      alt: novo.nome.trim(),
    };

    setCategorias((anteriores) => {
      const atualizadas = anteriores.map((cat) => {
        if (cat.id !== novo.categoriaId) return cat;

        const novosItens = [...cat.itens, novoItem];
        const unidade = cat.id === 'acai' ? 'tamanhos' : 'sabores';

        return {
          ...cat,
          subtitulo: `${novosItens.length} ${unidade}`,
          itens: novosItens,
        };
      });

      try {
        localStorage.setItem('cg_categorias_menu', JSON.stringify(atualizadas));
      } catch {
        // ignora erro de cota
      }

      return atualizadas;
    });
  }

  async function removerProduto(
    categoriaId: string,
    produtoId: number
  ): Promise<void> {
    try {
      await produtoService.remover(produtoId);
    } catch {
      // Continua removendo localmente caso a API esteja offline ou o item seja inicial
    }

    setCategorias((anteriores) => {
      const atualizadas = anteriores.map((cat) => {
        if (cat.id !== categoriaId) return cat;

        const itensRestantes = cat.itens.filter((item) => item.id !== produtoId);
        const unidade = cat.id === 'acai' ? 'tamanhos' : 'sabores';

        return {
          ...cat,
          subtitulo: `${itensRestantes.length} ${unidade}`,
          itens: itensRestantes,
        };
      });

      try {
        localStorage.setItem('cg_categorias_menu', JSON.stringify(atualizadas));
      } catch {
        // ignora erro de cota
      }

      return atualizadas;
    });
  }

  return (
    <ProdutosContext.Provider
      value={{ categorias, adicionarProduto, removerProduto }}
    >
      {children}
    </ProdutosContext.Provider>
  );
}

export function useProdutos() {
  const context = useContext(ProdutosContext);
  if (!context) {
    throw new Error('useProdutos deve ser usado dentro de um ProdutosProvider');
  }
  return context;
}