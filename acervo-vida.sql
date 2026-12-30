-- Acervo: compras, escolaridade, certificados, empregos, eventos e momentos (linha do tempo). Pode rodar de novo sem problema.
alter table public.acervo drop constraint if exists acervo_kind_check;
alter table public.acervo add constraint acervo_kind_check check (kind in (
  'foto','video','arte','desenho','projeto','link','texto','conquista',
  'compra','escola','certificado','emprego','evento','marco'));
