-- Seed idempotente dos imóveis que já existiam no site.
-- Todos estavam marcados como sample=true; a flag é preservada para revisão no painel.
-- Rodar novamente não sobrescreve edições feitas no painel (ON CONFLICT DO NOTHING).

INSERT INTO property_types(id,name,slug,category,sort_order) VALUES('type-apartamento','Apartamento','apartamento','urbano',0) ON CONFLICT(name) DO NOTHING;
INSERT INTO property_types(id,name,slug,category,sort_order) VALUES('type-area','Área','area','rural',1) ON CONFLICT(name) DO NOTHING;
INSERT INTO property_types(id,name,slug,category,sort_order) VALUES('type-casa','Casa','casa','urbano',2) ON CONFLICT(name) DO NOTHING;
INSERT INTO property_types(id,name,slug,category,sort_order) VALUES('type-chacara','Chácara','chacara','rural',3) ON CONFLICT(name) DO NOTHING;
INSERT INTO property_types(id,name,slug,category,sort_order) VALUES('type-fazenda','Fazenda','fazenda','rural',4) ON CONFLICT(name) DO NOTHING;
INSERT INTO property_types(id,name,slug,category,sort_order) VALUES('type-sala-comercial','Sala comercial','sala-comercial','urbano',5) ON CONFLICT(name) DO NOTHING;
INSERT INTO locations(id,city,state,neighborhood,sort_order) VALUES('loc-1','Alto Araguaia','MT','Centro',0) ON CONFLICT(city,state,neighborhood) DO NOTHING;
INSERT INTO locations(id,city,state,neighborhood,sort_order) VALUES('loc-2','Alto Araguaia','MT','Alto Araguaia',1) ON CONFLICT(city,state,neighborhood) DO NOTHING;
INSERT INTO locations(id,city,state,neighborhood,sort_order) VALUES('loc-3','Alto Garças','MT','Alto Garças',2) ON CONFLICT(city,state,neighborhood) DO NOTHING;
INSERT INTO locations(id,city,state,neighborhood,sort_order) VALUES('loc-4','Santa Rita do Araguaia','GO','Santa Rita do Araguaia',3) ON CONFLICT(city,state,neighborhood) DO NOTHING;
INSERT INTO locations(id,city,state,neighborhood,sort_order) VALUES('loc-5','Alto Taquari','MT','Alto Taquari',4) ON CONFLICT(city,state,neighborhood) DO NOTHING;

INSERT INTO properties(id,slug,code,title,summary,description,category,type_name,operation,status,featured,sample,price_cents,rent_price_cents,area,area_unit,bedrooms,bathrooms,garage,neighborhood,city,state,published_at) VALUES('seed-aa-1025','apartamento-aconchegante-no-centro-aa-1025','AA-1025','Apartamento aconchegante no centro','Apartamento de 70 m² no centro de Alto Araguaia para alugar.','Apartamento aconchegante no centro, com dois quartos e boa conveniência para
o dia a dia. Disponibilidade e valores devem ser confirmados com a equipe.

Dados migrados do site público em 24/11/2026.','urbano','Apartamento','aluguel','publicado',0,1,150000,NULL,70,'m²',2,1,1,'Centro','Alto Araguaia','MT',datetime('now')) ON CONFLICT(code) DO NOTHING;
INSERT INTO property_features(property_id,feature,sort_order) SELECT id,'2 quartos',0 FROM properties WHERE code='AA-1025' ON CONFLICT(property_id,feature) DO NOTHING;
INSERT INTO property_features(property_id,feature,sort_order) SELECT id,'1 banheiro',1 FROM properties WHERE code='AA-1025' ON CONFLICT(property_id,feature) DO NOTHING;
INSERT INTO property_features(property_id,feature,sort_order) SELECT id,'1 vaga',2 FROM properties WHERE code='AA-1025' ON CONFLICT(property_id,feature) DO NOTHING;
INSERT INTO property_features(property_id,feature,sort_order) SELECT id,'Centro',3 FROM properties WHERE code='AA-1025' ON CONFLICT(property_id,feature) DO NOTHING;
INSERT INTO media_assets(id,property_id,purpose,storage_provider,url,filename,content_type,alt_text,sort_order,is_cover) SELECT 'seed-aa-1025-img-1',id,'property','external','/images/properties/aa-1025.webp','aa-1025.webp','image/webp','Apartamento aconchegante no centro',0,1 FROM properties WHERE code='AA-1025' ON CONFLICT(id) DO NOTHING;
INSERT INTO media_assets(id,property_id,purpose,storage_provider,url,filename,content_type,alt_text,sort_order,is_cover) SELECT 'seed-aa-1025-img-2',id,'property','external','/images/gallery/g2.webp','g2.webp','image/webp','Apartamento aconchegante no centro',1,0 FROM properties WHERE code='AA-1025' ON CONFLICT(id) DO NOTHING;

INSERT INTO properties(id,slug,code,title,summary,description,category,type_name,operation,status,featured,sample,price_cents,rent_price_cents,area,area_unit,bedrooms,bathrooms,garage,neighborhood,city,state,published_at) VALUES('seed-aa-1031','apartamento-mobiliado-para-locacao-aa-1031','AA-1031','Apartamento mobiliado para locação','Apartamento mobiliado com 82 m², dois quartos e uma vaga em Alto Araguaia.','Apartamento pronto para morar, com sala integrada, dois quartos e boa localização
em Alto Araguaia. Uma opção prática para quem busca locação com estrutura já
instalada.

Dados migrados do site público em 24/11/2026. Confirme disponibilidade, valor e
fotos com a equipe antes de qualquer atualização.','urbano','Apartamento','aluguel','publicado',1,1,220000,NULL,82,'m²',2,2,1,'Alto Araguaia','Alto Araguaia','MT',datetime('now')) ON CONFLICT(code) DO NOTHING;
INSERT INTO property_features(property_id,feature,sort_order) SELECT id,'Mobiliado',0 FROM properties WHERE code='AA-1031' ON CONFLICT(property_id,feature) DO NOTHING;
INSERT INTO property_features(property_id,feature,sort_order) SELECT id,'2 quartos',1 FROM properties WHERE code='AA-1031' ON CONFLICT(property_id,feature) DO NOTHING;
INSERT INTO property_features(property_id,feature,sort_order) SELECT id,'2 banheiros',2 FROM properties WHERE code='AA-1031' ON CONFLICT(property_id,feature) DO NOTHING;
INSERT INTO property_features(property_id,feature,sort_order) SELECT id,'1 vaga',3 FROM properties WHERE code='AA-1031' ON CONFLICT(property_id,feature) DO NOTHING;
INSERT INTO media_assets(id,property_id,purpose,storage_provider,url,filename,content_type,alt_text,sort_order,is_cover) SELECT 'seed-aa-1031-img-1',id,'property','external','/images/properties/aa-1031.webp','aa-1031.webp','image/webp','Apartamento mobiliado para locação',0,1 FROM properties WHERE code='AA-1031' ON CONFLICT(id) DO NOTHING;
INSERT INTO media_assets(id,property_id,purpose,storage_provider,url,filename,content_type,alt_text,sort_order,is_cover) SELECT 'seed-aa-1031-img-2',id,'property','external','/images/gallery/g1.webp','g1.webp','image/webp','Apartamento mobiliado para locação',1,0 FROM properties WHERE code='AA-1031' ON CONFLICT(id) DO NOTHING;
INSERT INTO media_assets(id,property_id,purpose,storage_provider,url,filename,content_type,alt_text,sort_order,is_cover) SELECT 'seed-aa-1031-img-3',id,'property','external','/images/gallery/g2.webp','g2.webp','image/webp','Apartamento mobiliado para locação',2,0 FROM properties WHERE code='AA-1031' ON CONFLICT(id) DO NOTHING;
INSERT INTO media_assets(id,property_id,purpose,storage_provider,url,filename,content_type,alt_text,sort_order,is_cover) SELECT 'seed-aa-1031-img-4',id,'property','external','/images/gallery/g3.webp','g3.webp','image/webp','Apartamento mobiliado para locação',3,0 FROM properties WHERE code='AA-1031' ON CONFLICT(id) DO NOTHING;
INSERT INTO media_assets(id,property_id,purpose,storage_provider,url,filename,content_type,alt_text,sort_order,is_cover) SELECT 'seed-aa-1031-img-5',id,'property','external','/images/gallery/g4.webp','g4.webp','image/webp','Apartamento mobiliado para locação',4,0 FROM properties WHERE code='AA-1031' ON CONFLICT(id) DO NOTHING;
INSERT INTO media_assets(id,property_id,purpose,storage_provider,url,filename,content_type,alt_text,sort_order,is_cover) SELECT 'seed-aa-1031-img-6',id,'property','external','/images/gallery/g5.webp','g5.webp','image/webp','Apartamento mobiliado para locação',5,0 FROM properties WHERE code='AA-1031' ON CONFLICT(id) DO NOTHING;

INSERT INTO properties(id,slug,code,title,summary,description,category,type_name,operation,status,featured,sample,price_cents,rent_price_cents,area,area_unit,bedrooms,bathrooms,garage,neighborhood,city,state,published_at) VALUES('seed-aa-1030','area-rural-para-investimento-aa-1030','AA-1030','Área rural para investimento','Área rural de 420 hectares em Alto Garças para investimento.','Área com extensão expressiva em Alto Garças, indicada para projetos de
investimento no campo. Documentação, zoneamento e acessos devem ser validados
pela equipe antes da negociação.

Dados migrados do site público em 24/11/2026.','rural','Área','venda','publicado',1,1,620000000,NULL,420,'ha',0,0,0,'Alto Garças','Alto Garças','MT',datetime('now')) ON CONFLICT(code) DO NOTHING;
INSERT INTO property_features(property_id,feature,sort_order) SELECT id,'420 ha',0 FROM properties WHERE code='AA-1030' ON CONFLICT(property_id,feature) DO NOTHING;
INSERT INTO property_features(property_id,feature,sort_order) SELECT id,'Área de investimento',1 FROM properties WHERE code='AA-1030' ON CONFLICT(property_id,feature) DO NOTHING;
INSERT INTO property_features(property_id,feature,sort_order) SELECT id,'Acesso regional',2 FROM properties WHERE code='AA-1030' ON CONFLICT(property_id,feature) DO NOTHING;
INSERT INTO media_assets(id,property_id,purpose,storage_provider,url,filename,content_type,alt_text,sort_order,is_cover) SELECT 'seed-aa-1030-img-1',id,'property','external','/images/properties/rural-investment.webp','rural-investment.webp','image/webp','Área rural para investimento',0,1 FROM properties WHERE code='AA-1030' ON CONFLICT(id) DO NOTHING;
INSERT INTO media_assets(id,property_id,purpose,storage_provider,url,filename,content_type,alt_text,sort_order,is_cover) SELECT 'seed-aa-1030-img-2',id,'property','external','/images/gallery/g1.webp','g1.webp','image/webp','Área rural para investimento',1,0 FROM properties WHERE code='AA-1030' ON CONFLICT(id) DO NOTHING;
INSERT INTO media_assets(id,property_id,purpose,storage_provider,url,filename,content_type,alt_text,sort_order,is_cover) SELECT 'seed-aa-1030-img-3',id,'property','external','/images/gallery/g4.webp','g4.webp','image/webp','Área rural para investimento',2,0 FROM properties WHERE code='AA-1030' ON CONFLICT(id) DO NOTHING;

INSERT INTO properties(id,slug,code,title,summary,description,category,type_name,operation,status,featured,sample,price_cents,rent_price_cents,area,area_unit,bedrooms,bathrooms,garage,neighborhood,city,state,published_at) VALUES('seed-aa-1029','casa-familiar-com-varanda-aa-1029','AA-1029','Casa familiar com varanda','Casa com varanda, 145 m², três quartos e possibilidade de venda ou locação.','Casa familiar com varanda, boa distribuição dos ambientes e opção de venda ou
locação. A escritura e as condições comerciais devem ser confirmadas no
atendimento.

Dados migrados do site público em 24/11/2026.','urbano','Casa','venda_e_aluguel','publicado',1,1,42000000,420000,145,'m²',3,2,1,'Alto Araguaia','Alto Araguaia','MT',datetime('now')) ON CONFLICT(code) DO NOTHING;
INSERT INTO property_features(property_id,feature,sort_order) SELECT id,'Varanda',0 FROM properties WHERE code='AA-1029' ON CONFLICT(property_id,feature) DO NOTHING;
INSERT INTO property_features(property_id,feature,sort_order) SELECT id,'3 quartos',1 FROM properties WHERE code='AA-1029' ON CONFLICT(property_id,feature) DO NOTHING;
INSERT INTO property_features(property_id,feature,sort_order) SELECT id,'2 banheiros',2 FROM properties WHERE code='AA-1029' ON CONFLICT(property_id,feature) DO NOTHING;
INSERT INTO property_features(property_id,feature,sort_order) SELECT id,'1 vaga',3 FROM properties WHERE code='AA-1029' ON CONFLICT(property_id,feature) DO NOTHING;
INSERT INTO media_assets(id,property_id,purpose,storage_provider,url,filename,content_type,alt_text,sort_order,is_cover) SELECT 'seed-aa-1029-img-1',id,'property','external','/images/properties/aa-1029.webp','aa-1029.webp','image/webp','Casa familiar com varanda',0,1 FROM properties WHERE code='AA-1029' ON CONFLICT(id) DO NOTHING;
INSERT INTO media_assets(id,property_id,purpose,storage_provider,url,filename,content_type,alt_text,sort_order,is_cover) SELECT 'seed-aa-1029-img-2',id,'property','external','/images/gallery/g2.webp','g2.webp','image/webp','Casa familiar com varanda',1,0 FROM properties WHERE code='AA-1029' ON CONFLICT(id) DO NOTHING;
INSERT INTO media_assets(id,property_id,purpose,storage_provider,url,filename,content_type,alt_text,sort_order,is_cover) SELECT 'seed-aa-1029-img-3',id,'property','external','/images/gallery/g3.webp','g3.webp','image/webp','Casa familiar com varanda',2,0 FROM properties WHERE code='AA-1029' ON CONFLICT(id) DO NOTHING;

INSERT INTO properties(id,slug,code,title,summary,description,category,type_name,operation,status,featured,sample,price_cents,rent_price_cents,area,area_unit,bedrooms,bathrooms,garage,neighborhood,city,state,published_at) VALUES('seed-aa-1024','casa-moderna-com-area-de-lazer-aa-1024','AA-1024','Casa moderna com área de lazer','Casa moderna de 180 m² com área de lazer em Alto Araguaia.','Casa com projeto moderno e área de lazer, três quartos e duas vagas. Uma opção
para famílias que buscam espaço e conforto na cidade.

Dados migrados do site público em 24/11/2026.','urbano','Casa','venda','publicado',0,1,65000000,NULL,180,'m²',3,2,2,'Alto Araguaia','Alto Araguaia','MT',datetime('now')) ON CONFLICT(code) DO NOTHING;
INSERT INTO property_features(property_id,feature,sort_order) SELECT id,'Área de lazer',0 FROM properties WHERE code='AA-1024' ON CONFLICT(property_id,feature) DO NOTHING;
INSERT INTO property_features(property_id,feature,sort_order) SELECT id,'3 quartos',1 FROM properties WHERE code='AA-1024' ON CONFLICT(property_id,feature) DO NOTHING;
INSERT INTO property_features(property_id,feature,sort_order) SELECT id,'2 banheiros',2 FROM properties WHERE code='AA-1024' ON CONFLICT(property_id,feature) DO NOTHING;
INSERT INTO property_features(property_id,feature,sort_order) SELECT id,'2 vagas',3 FROM properties WHERE code='AA-1024' ON CONFLICT(property_id,feature) DO NOTHING;
INSERT INTO media_assets(id,property_id,purpose,storage_provider,url,filename,content_type,alt_text,sort_order,is_cover) SELECT 'seed-aa-1024-img-1',id,'property','external','/images/properties/aa-1024.webp','aa-1024.webp','image/webp','Casa moderna com área de lazer',0,1 FROM properties WHERE code='AA-1024' ON CONFLICT(id) DO NOTHING;
INSERT INTO media_assets(id,property_id,purpose,storage_provider,url,filename,content_type,alt_text,sort_order,is_cover) SELECT 'seed-aa-1024-img-2',id,'property','external','/images/gallery/g3.webp','g3.webp','image/webp','Casa moderna com área de lazer',1,0 FROM properties WHERE code='AA-1024' ON CONFLICT(id) DO NOTHING;
INSERT INTO media_assets(id,property_id,purpose,storage_provider,url,filename,content_type,alt_text,sort_order,is_cover) SELECT 'seed-aa-1024-img-3',id,'property','external','/images/gallery/g5.webp','g5.webp','image/webp','Casa moderna com área de lazer',2,0 FROM properties WHERE code='AA-1024' ON CONFLICT(id) DO NOTHING;

INSERT INTO properties(id,slug,code,title,summary,description,category,type_name,operation,status,featured,sample,price_cents,rent_price_cents,area,area_unit,bedrooms,bathrooms,garage,neighborhood,city,state,published_at) VALUES('seed-aa-1028','chacara-com-casa-e-nascente-aa-1028','AA-1028','Chácara com casa e nascente','Chácara com 12 hectares, casa e nascente em Santa Rita do Araguaia - GO.','Chácara com área verde, casa e nascente, em Santa Rita do Araguaia. Uma opção
para quem busca espaço e contato com a natureza sem sair da região.

Dados migrados do site público em 24/11/2026.','rural','Chácara','venda','publicado',1,1,89000000,NULL,12,'ha',3,2,0,'Santa Rita do Araguaia','Santa Rita do Araguaia','GO',datetime('now')) ON CONFLICT(code) DO NOTHING;
INSERT INTO property_features(property_id,feature,sort_order) SELECT id,'12 ha',0 FROM properties WHERE code='AA-1028' ON CONFLICT(property_id,feature) DO NOTHING;
INSERT INTO property_features(property_id,feature,sort_order) SELECT id,'Nascente',1 FROM properties WHERE code='AA-1028' ON CONFLICT(property_id,feature) DO NOTHING;
INSERT INTO property_features(property_id,feature,sort_order) SELECT id,'Casa',2 FROM properties WHERE code='AA-1028' ON CONFLICT(property_id,feature) DO NOTHING;
INSERT INTO property_features(property_id,feature,sort_order) SELECT id,'3 quartos',3 FROM properties WHERE code='AA-1028' ON CONFLICT(property_id,feature) DO NOTHING;
INSERT INTO media_assets(id,property_id,purpose,storage_provider,url,filename,content_type,alt_text,sort_order,is_cover) SELECT 'seed-aa-1028-img-1',id,'property','external','/images/properties/aa-1028.webp','aa-1028.webp','image/webp','Chácara com casa e nascente',0,1 FROM properties WHERE code='AA-1028' ON CONFLICT(id) DO NOTHING;
INSERT INTO media_assets(id,property_id,purpose,storage_provider,url,filename,content_type,alt_text,sort_order,is_cover) SELECT 'seed-aa-1028-img-2',id,'property','external','/images/gallery/g5.webp','g5.webp','image/webp','Chácara com casa e nascente',1,0 FROM properties WHERE code='AA-1028' ON CONFLICT(id) DO NOTHING;
INSERT INTO media_assets(id,property_id,purpose,storage_provider,url,filename,content_type,alt_text,sort_order,is_cover) SELECT 'seed-aa-1028-img-3',id,'property','external','/images/gallery/g1.webp','g1.webp','image/webp','Chácara com casa e nascente',2,0 FROM properties WHERE code='AA-1028' ON CONFLICT(id) DO NOTHING;

INSERT INTO properties(id,slug,code,title,summary,description,category,type_name,operation,status,featured,sample,price_cents,rent_price_cents,area,area_unit,bedrooms,bathrooms,garage,neighborhood,city,state,published_at) VALUES('seed-aa-1026','fazenda-produtiva-com-estrutura-completa-aa-1026','AA-1026','Fazenda produtiva com estrutura completa','Fazenda de 1200 hectares em Alto Taquari com estrutura para produção.','Fazenda com estrutura completa em Alto Taquari, voltada à produção rural em
escala. A documentação e os índices produtivos devem ser conferidos na
negociação.

Dados migrados do site público em 24/11/2026.','rural','Fazenda','venda','publicado',0,1,1800000000,NULL,1200,'ha',0,0,0,'Alto Taquari','Alto Taquari','MT',datetime('now')) ON CONFLICT(code) DO NOTHING;
INSERT INTO property_features(property_id,feature,sort_order) SELECT id,'1200 ha',0 FROM properties WHERE code='AA-1026' ON CONFLICT(property_id,feature) DO NOTHING;
INSERT INTO property_features(property_id,feature,sort_order) SELECT id,'Estrutura completa',1 FROM properties WHERE code='AA-1026' ON CONFLICT(property_id,feature) DO NOTHING;
INSERT INTO property_features(property_id,feature,sort_order) SELECT id,'Produção rural',2 FROM properties WHERE code='AA-1026' ON CONFLICT(property_id,feature) DO NOTHING;
INSERT INTO media_assets(id,property_id,purpose,storage_provider,url,filename,content_type,alt_text,sort_order,is_cover) SELECT 'seed-aa-1026-img-1',id,'property','external','/images/properties/rural-investment.webp','rural-investment.webp','image/webp','Fazenda produtiva com estrutura completa',0,1 FROM properties WHERE code='AA-1026' ON CONFLICT(id) DO NOTHING;
INSERT INTO media_assets(id,property_id,purpose,storage_provider,url,filename,content_type,alt_text,sort_order,is_cover) SELECT 'seed-aa-1026-img-2',id,'property','external','/images/gallery/g1.webp','g1.webp','image/webp','Fazenda produtiva com estrutura completa',1,0 FROM properties WHERE code='AA-1026' ON CONFLICT(id) DO NOTHING;
INSERT INTO media_assets(id,property_id,purpose,storage_provider,url,filename,content_type,alt_text,sort_order,is_cover) SELECT 'seed-aa-1026-img-3',id,'property','external','/images/gallery/g3.webp','g3.webp','image/webp','Fazenda produtiva com estrutura completa',2,0 FROM properties WHERE code='AA-1026' ON CONFLICT(id) DO NOTHING;

INSERT INTO properties(id,slug,code,title,summary,description,category,type_name,operation,status,featured,sample,price_cents,rent_price_cents,area,area_unit,bedrooms,bathrooms,garage,neighborhood,city,state,published_at) VALUES('seed-aa-1027','sala-comercial-em-localizacao-estrategica-aa-1027','AA-1027','Sala comercial em localização estratégica','Sala comercial de 120 m² em Alto Garças com venda e locação disponíveis.','Espaço comercial em ponto estratégico de Alto Garças, com 120 m², dois
banheiros e duas vagas. Ideal para consultório, escritório ou pequeno negócio.

Dados migrados do site público em 24/11/2026.','urbano','Sala comercial','venda_e_aluguel','publicado',0,1,350000,350000,120,'m²',0,2,2,'Alto Garças','Alto Garças','MT',datetime('now')) ON CONFLICT(code) DO NOTHING;
INSERT INTO property_features(property_id,feature,sort_order) SELECT id,'120 m²',0 FROM properties WHERE code='AA-1027' ON CONFLICT(property_id,feature) DO NOTHING;
INSERT INTO property_features(property_id,feature,sort_order) SELECT id,'2 banheiros',1 FROM properties WHERE code='AA-1027' ON CONFLICT(property_id,feature) DO NOTHING;
INSERT INTO property_features(property_id,feature,sort_order) SELECT id,'2 vagas',2 FROM properties WHERE code='AA-1027' ON CONFLICT(property_id,feature) DO NOTHING;
INSERT INTO property_features(property_id,feature,sort_order) SELECT id,'Localização estratégica',3 FROM properties WHERE code='AA-1027' ON CONFLICT(property_id,feature) DO NOTHING;
INSERT INTO media_assets(id,property_id,purpose,storage_provider,url,filename,content_type,alt_text,sort_order,is_cover) SELECT 'seed-aa-1027-img-1',id,'property','external','/images/properties/aa-1027.webp','aa-1027.webp','image/webp','Sala comercial em localização estratégica',0,1 FROM properties WHERE code='AA-1027' ON CONFLICT(id) DO NOTHING;
INSERT INTO media_assets(id,property_id,purpose,storage_provider,url,filename,content_type,alt_text,sort_order,is_cover) SELECT 'seed-aa-1027-img-2',id,'property','external','/images/gallery/g4.webp','g4.webp','image/webp','Sala comercial em localização estratégica',1,0 FROM properties WHERE code='AA-1027' ON CONFLICT(id) DO NOTHING;

-- Campos personalizados de exemplo: desativados por padrão para não alterar o cadastro atual.
INSERT INTO custom_fields(id,field_key,label,field_type,help_text,active,sort_order,options_json,show_on_card,show_on_detail,filterable) VALUES
('field-aceita-financiamento','aceita_financiamento','Aceita financiamento','boolean','Exemplo: ative em Painel > Campos do imóvel.',0,100,'[]',1,1,1),
('field-mobiliado','mobiliado','Mobiliado','boolean','Exemplo de campo sim/não.',0,101,'[]',0,1,1),
('field-padrao-acabamento','padrao_acabamento','Padrão de acabamento','select','Exemplo de campo de escolha.',0,102,'["Simples","Médio","Alto padrão"]',0,1,1)
ON CONFLICT(field_key) DO NOTHING;
