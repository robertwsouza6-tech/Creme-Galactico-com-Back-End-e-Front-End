import { createContext, useContext, useState, type ReactNode } from 'react';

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
  imagemBase64?: string;
}

interface ProdutosContextType {
  categorias: Categoria[];
  adicionarProduto: (novo: NovoProdutoInput) => void;
  removerProduto: (categoriaId: string, produtoId: number) => void;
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
        preco: 'R$ 14,90',
        imagem: coneSorveteOrbita,
        alt: 'Baunilha Estelar',
      },
      {
        id: 2,
        nome: 'Chocolate Buraco Negro',
        descricao: '70% cacau intenso',
        preco: 'R$ 16,90',
        imagem: coneChocolateVortice,
        alt: 'Chocolate Buraco Negro',
      },
      {
        id: 3,
        nome: 'Morango Supernova',
        descricao: 'Fresco com pedaços',
        preco: 'R$ 15,90',
        imagem: casquinhaMorangoEspaco,
        alt: 'Morango Supernova',
      },
      {
        id: 4,
        nome: 'Pistache de Andrômeda',
        descricao: 'Italiano com toque salgado',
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
        preco: 'R$ 18,90',
        imagem: sundaeChocolateBuracoNegro,
        alt: 'Sundae Buraco Negro',
      },
      {
        id: 6,
        nome: 'Sundae Supernova',
        descricao: 'Morango, chantilly e paçoca',
        preco: 'R$ 18,90',
        imagem: sundaeMorangoSupernova,
        alt: 'Sundae Supernova',
      },
      {
        id: 7,
        nome: 'Sundae Órbita Dourada',
        descricao: 'Caramelo salgado e amendoim',
        preco: 'R$ 19,90',
        imagem: sundaeCarameloAnel,
        alt: 'Sundae Órbita',
      },
      {
        id: 8,
        nome: 'Sundae Pistache Lunar',
        descricao: 'Pistache com calda branca',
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
        preco: 'R$ 24,90',
        imagem: milkshakeBaunilhaGalactico,
        alt: 'Shake Via Láctea',
      },
      {
        id: 10,
        nome: 'Buraco Negro',
        descricao: 'Chocolate + Oreo + Nutella - 500ml',
        preco: 'R$ 26,90',
        imagem: milkshakeChocolateBuracoNegro,
        alt: 'Shake Buraco Negro',
      },
      {
        id: 11,
        nome: 'Supernova',
        descricao: 'Morango com leite ninho - 500ml',
        preco: 'R$ 24,90',
        imagem: milkshakeMorangoSupernova,
        alt: 'Shake Supernova',
      },
      {
        id: 12,
        nome: 'Astronauta',
        descricao: 'Doce de leite com paçoca - 500ml',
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
        preco: 'R$ 16,90',
        imagem: acaiMorangoBanana,
        alt: 'Açaí Meteoro',
      },
      {
        id: 14,
        nome: 'Açaí Cometa 500ml',
        descricao: 'Puro + 3 toppings',
        preco: 'R$ 22,90',
        imagem: acaiMorangoBananaGranola,
        alt: 'Açaí Cometa',
      },
      {
        id: 15,
        nome: 'Açaí Galáxia 700ml',
        descricao: 'Puro + 4 toppings + calda',
        preco: 'R$ 28,90',
        imagem: acaiQuatroCoberturas,
        alt: 'Açaí Galáxia',
      },
      {
        id: 16,
        nome: 'Açaí Universo 1 Litro',
        descricao: 'Família + 5 toppings',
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
        preco: 'R$ 9,90',
        imagem: picoleFrutasAuroras,
        alt: 'Aurora',
      },
      {
        id: 18,
        nome: 'Eclipse',
        descricao: 'Chocolate branco e maracujá',
        preco: 'R$ 9,90',
        imagem: picoleMaracujaEclipse,
        alt: 'Eclipse',
      },
      {
        id: 19,
        nome: 'Órbita',
        descricao: 'Kiwi, limão e hortelã',
        preco: 'R$ 9,90',
        imagem: picoleKiwiHortela,
        alt: 'Órbita',
      },
      {
        id: 20,
        nome: 'Pulsar',
        descricao: 'Manga com maracujá',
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

export function ProdutosProvider({ children }: { children: ReactNode }) {
  const [categorias, setCategorias] = useState<Categoria[]>(() => {
    try {
      const salvo = localStorage.getItem('cg_categorias_menu');
      return salvo ? (JSON.parse(salvo) as Categoria[]) : CATEGORIAS_INICIAIS;
    } catch {
      return CATEGORIAS_INICIAIS;
    }
  });

  function adicionarProduto(novo: NovoProdutoInput) {
    const novoItem: Produto = {
      id: Date.now(),
      nome: novo.nome.trim(),
      descricao: novo.descricao.trim(),
      preco: formatarPrecoBRL(novo.preco),
      imagem:
        novo.imagemBase64 ||
        IMAGEM_PADRAO_CATEGORIA[novo.categoriaId] ||
        coneSorveteOrbita,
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
      }

      return atualizadas;
    });
  }

  function removerProduto(categoriaId: string, produtoId: number) {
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