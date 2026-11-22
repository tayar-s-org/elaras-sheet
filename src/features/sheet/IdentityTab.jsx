import React, { useState } from "react";
import { Field, NumberField } from "../../ui/Field.jsx";
import { stageForXP } from "../../catalogRules.js";
import { MAX_MONEY } from "../../money.js";
import Templates from "../../Templates.jsx";
import TokenMaker from "../token/TokenMaker.jsx";
import { uploadTokenImage, tokenUrl, saveTokenArtwork } from "../../lib/tokens.js";

export default function IdentityTab({ auth, c, d, update, rule, setC, setToast }) {
  const [maker, setMaker] = useState(false);
  const userId = auth?.user?.id;
  const tokenSrc = tokenUrl(c.tokenImage);
  return (
            <>
              <p className="intro">
                Toda aventura começa com alguém que decide partir.
              </p>
              <div className="form-grid">
                <Field label="Nome do personagem">
                  <input
                    value={c.name}
                    maxLength={100}
                    placeholder="Como vão lembrar de você?"
                    onChange={(e) => update("name", e.target.value)}
                  />
                </Field>
                <Field label="Jogador">
                  <input
                    value={c.player}
                    maxLength={100}
                    onChange={(e) => update("player", e.target.value)}
                  />
                </Field>
                <Field label="Idade">
                  <input
                    value={c.age}
                    maxLength={30}
                    placeholder="Ex.: 27 anos"
                    onChange={(e) => update("age", e.target.value)}
                  />
                </Field>
                <Field label="Raça atual" hint="Escolha em “Começar com o livro”, logo abaixo, para aplicar os traços da raça.">
                  <input value={c.race} maxLength={100} onChange={e => update("race", e.target.value)} disabled={Boolean(c.raceId)} />
                </Field>
                <Field label="Vila de origem">
                  <select
                    value={c.village}
                    onChange={(e) => update("village", e.target.value)}
                  >
                    {[
                      "Miryndol",
                      "Seylara",
                      "Eldwën",
                      "Tirashae",
                      "Lorandel",
                      "Valmyra",
                      "Outra origem",
                    ].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </Field>
                <div className="wide">
                  <Field label="Conceito">
                    <input
                      maxLength={200}
                      placeholder="Barda elfa · arco e canções arcanas"
                      value={c.concept}
                      onChange={(e) => update("concept", e.target.value)}
                    />
                  </Field>
                </div>
              </div>
              <Templates character={c} onChange={setC} onLoad={(title, action) => setConfirm({ title, text: "A ficha atual será substituída.", action })} />
              <div className="item-card token-card">
                {tokenSrc ? <img className="token-thumb" src={tokenSrc} alt={`Token de ${c.name || "personagem"}`} /> : <span className="token-thumb empty" aria-hidden="true">?</span>}
                <div>
                  <b>Token do personagem</b>
                  <p className="muted">A imagem que representa você no tabuleiro da mesa. Crie com um retrato, forma e moldura.</p>
                  <div className="row token-row">
                    <button type="button" className="outline" disabled={!userId} onClick={() => setMaker(true)}>{c.tokenImage ? "Editar token" : "Criar token"}</button>
                    {c.tokenImage && <button type="button" className="text-button danger" onClick={() => setC(prev => ({ ...prev, tokenImage: "", tokenArtwork: undefined }))}>Remover</button>}
                  </div>
                  {!userId && <p className="muted">Entre na sua conta para salvar o token.</p>}
                </div>
              </div>
              {maker && <TokenMaker name={c.name} artwork={c.tokenArtwork} imagePath={c.tokenImage} onClose={() => setMaker(false)}
                onSave={async (blob, extra) => {
                  const tokenArtwork = await saveTokenArtwork(userId, extra.artwork);
                  const tokenImage = await uploadTokenImage(userId, blob);
                  setC(prev => ({ ...prev, tokenImage, tokenArtwork }));
                  setToast("Token salvo na ficha.");
                }} />}
              <div className="callout">
                <b>As florestas de Sylvargan</b>
                <p>
                  A campanha começa em uma das seis vilas do leste. Miryndol e
                  Seylara ficam perto de Vaelyndra, Eldwën e Tirashae a uma
                  distância normal, Lorandel e Valmyra ficam longe.
                </p>
              </div>
              <div className="form-grid">
                <NumberField label="Experiência (XP)" value={c.xp} max={1000000} onChange={v => update("xp", v)} hint="A cada 5 XP, sobe um nível e recebe 2 pontos. O XP dado pelo mestre é somado aqui sozinho." />
                <Field label="Nível calculado"><output>{d.level} · +{d.progressionPoints} pontos de progressão</output></Field>
                <div className="wide"><NumberField label="Dinheiro ($)" value={c.money} max={MAX_MONEY} onChange={v => update("money", v)}
                  hint="Toda ficha começa com 500. O mestre pode adicionar dinheiro; registre aqui o que você gastar." /></div>
              </div>
              <h3>Acordos de criação</h3>
              <p className="muted">
                A ficha começa com 30 pontos e recebe 2 pontos por nível. O contador usa um
                orçamento compartilhado para atributos, perícias e vantagens.
                Estágio do livro: {stageForXP(c.xp)}. Nível da mesa = piso(XP / 5).
              </p>
              <div className="form-grid">
                <Field
                  label="Pontos iniciais"
                  hint="Padrão da mesa: 30 pontos. Vazio também considera 30."
                >
                  <input
                    type="number"
                    min="0"
                    max="10000"
                    value={c.rules.budget}
                    placeholder="A definir"
                    onChange={(e) =>
                      rule(
                        "budget",
                        e.target.value === ""
                          ? ""
                          : Math.max(
                              0,
                              Math.min(
                                10000,
                                Math.trunc(Number(e.target.value)),
                              ),
                            ),
                      )
                    }
                  />
                </Field>
                <NumberField
                  label="Pontos extras acordados"
                  value={c.rules.extraPoints}
                  onChange={(v) => rule("extraPoints", v)}
                />
                <NumberField
                  label="Pontos gastos em outros avanços"
                  value={c.rules.spentElsewhere}
                  onChange={(v) => rule("spentElsewhere", v)}
                />

              </div>
            </>
  );
}
