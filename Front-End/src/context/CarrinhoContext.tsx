import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export interface ItemCarrinho {
  chave: string;
  produtoId: number;
  nome: string;
  precoUnitario: number;
  precoFormatado: string;
  imagem: string;
  toppings: string[];
  quantidade: number;
}

interface CarrinhoContextType {
  itens: ItemCarrinho[];
  totalItens: number;
  valorTotal: number;
  adicionarItem: (item: Omit<ItemCarrinho, 'chave' | 'quantidade'>) => void;
  alterarQuantidade: (chave: string, delta: number) => void;
  removerItem: (chave: string) => void;
  limparCarrinho: () => void;
}

const CarrinhoContext = createContext<CarrinhoContextType | undefined>(undefined);

export function parsePreco(precoStr: string): number {
  const limpo = precoStr.replace(/[^\d,.-]/g, '').replace(',', '.');
  const numero = parseFloat(limpo);
  return Number.isNaN(numero) ? 0 : numero;
}

export function formatarMoeda(valor: number): string {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function CarrinhoProvider({ children }: { children: ReactNode }) {
  const [itens, setItens] = useState<ItemCarrinho[]>(() => {
    const salvos = localStorage.getItem('carrinho_creme_galactico');
    return salvos ? JSON.parse(salvos) : [];
  });

  useEffect(() => {
    localStorage.setItem('carrinho_creme_galactico', JSON.stringify(itens));
  }, [itens]);

  function adicionarItem(novo: Omit<ItemCarrinho, 'chave' | 'quantidade'>) {
    const toppingsOrdenados = [...novo.toppings].sort();
    const chave = `${novo.produtoId}-${toppingsOrdenados.join('|')}`;

    setItens((anteriores) => {
      const existente = anteriores.find((i) => i.chave === chave);
      if (existente) {
        return anteriores.map((i) =>
          i.chave === chave ? { ...i, quantidade: i.quantidade + 1 } : i
        );
      }
      return [...anteriores, { ...novo, toppings: toppingsOrdenados, chave, quantidade: 1 }];
    });
  }

  function alterarQuantidade(chave: string, delta: number) {
    setItens((anteriores) =>
      anteriores
        .map((item) =>
          item.chave === chave
            ? { ...item, quantidade: item.quantidade + delta }
            : item
        )
        .filter((item) => item.quantidade > 0)
    );
  }

  function removerItem(chave: string) {
    setItens((anteriores) => anteriores.filter((item) => item.chave !== chave));
  }

  function limparCarrinho() {
    setItens([]);
  }

  const totalItens = itens.reduce((acc, item) => acc + item.quantidade, 0);
  const valorTotal = itens.reduce(
    (acc, item) => acc + item.precoUnitario * item.quantidade,
    0
  );

  return (
    <CarrinhoContext.Provider
      value={{
        itens,
        totalItens,
        valorTotal,
        adicionarItem,
        alterarQuantidade,
        removerItem,
        limparCarrinho,
      }}
    >
      {children}
    </CarrinhoContext.Provider>
  );
}

export function useCarrinho() {
  const context = useContext(CarrinhoContext);
  if (!context) {
    throw new Error('useCarrinho deve ser usado dentro de um CarrinhoProvider');
  }
  return context;
}