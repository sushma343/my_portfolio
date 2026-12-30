create type public.app_role as enum ('admin');
create type public.project_status as enum ('planning', 'in_progress', 'completed');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read own roles" on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end $$;

-- Projects
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 200),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 120),
  short_description text not null default '',
  full_description text not null default '',
  category text not null default '',
  technologies text[] not null default '{}',
  thumbnail_url text,
  cover_style text not null default 'grid',
  github_url text,
  demo_url text,
  project_status public.project_status not null default 'planning',
  is_published boolean not null default false,
  is_featured boolean not null default false,
  display_order integer not null default 0,
  notice text,
  workflow_steps text[] not null default '{}',
  sections jsonb not null default '[]'::jsonb,
  metrics jsonb not null default '[]'::jsonb,
  screenshots jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index projects_public_order_idx on public.projects (is_published, display_order, created_at desc);
grant select on public.projects to anon;
grant select, insert, update, delete on public.projects to authenticated;
grant all on public.projects to service_role;
alter table public.projects enable row level security;
create policy "Visitors read published projects" on public.projects for select to anon
  using (is_published);
create policy "Signed-in read published, admin reads all" on public.projects for select to authenticated
  using (is_published or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admin inserts projects" on public.projects for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admin updates projects" on public.projects for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admin deletes projects" on public.projects for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));
create trigger projects_set_updated_at before update on public.projects
  for each row execute function public.set_updated_at();

-- Site settings (single row)
create table public.site_settings (
  id boolean primary key default true check (id),
  contact_email text,
  github_url text,
  resume_path text,
  resume_file_name text,
  resume_updated_at timestamptz,
  updated_at timestamptz not null default now()
);
grant select on public.site_settings to anon, authenticated;
grant update on public.site_settings to authenticated;
grant all on public.site_settings to service_role;
alter table public.site_settings enable row level security;
create policy "Anyone reads site settings" on public.site_settings for select to anon, authenticated using (true);
create policy "Admin updates site settings" on public.site_settings for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create trigger site_settings_set_updated_at before update on public.site_settings
  for each row execute function public.set_updated_at();
insert into public.site_settings (id, contact_email, github_url)
  values (true, 'sushmasince2026@gmail.com', 'https://github.com/sushma343');

-- Contact messages
create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) between 3 and 255),
  subject text not null check (char_length(subject) between 1 and 200),
  message text not null check (char_length(message) between 1 and 5000),
  created_at timestamptz not null default now()
);
create index contact_messages_created_idx on public.contact_messages (created_at desc);
grant insert on public.contact_messages to anon, authenticated;
grant select, delete on public.contact_messages to authenticated;
grant all on public.contact_messages to service_role;
alter table public.contact_messages enable row level security;
create policy "Anyone can submit a message" on public.contact_messages for insert to anon, authenticated with check (true);
create policy "Admin reads messages" on public.contact_messages for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admin deletes messages" on public.contact_messages for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

-- Storage: only the admin may write project media and the resume
create policy "Admin manages portfolio files (select)" on storage.objects for select to authenticated
  using (bucket_id in ('project-media', 'resume') and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admin manages portfolio files (insert)" on storage.objects for insert to authenticated
  with check (bucket_id in ('project-media', 'resume') and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admin manages portfolio files (update)" on storage.objects for update to authenticated
  using (bucket_id in ('project-media', 'resume') and (select public.has_role((select auth.uid()), 'admin')))
  with check (bucket_id in ('project-media', 'resume') and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admin manages portfolio files (delete)" on storage.objects for delete to authenticated
  using (bucket_id in ('project-media', 'resume') and (select public.has_role((select auth.uid()), 'admin')));

-- Starting projects (only confirmed information; empty sections stay hidden on the public site)
insert into public.projects
  (title, slug, short_description, full_description, category, technologies, cover_style, project_status, is_published, is_featured, display_order, notice, workflow_steps, sections)
values
(
  'AI-Powered Pregnancy Information Chatbot Using Retrieval-Augmented Generation',
  'pregnancy-information-rag-chatbot',
  'An AI-powered question-answering chatbot designed to help pregnant women access relevant pregnancy-related educational information through Retrieval-Augmented Generation.',
  'This project applies Retrieval-Augmented Generation (RAG) to pregnancy-related educational content. Instead of relying on a language model alone, the chatbot first retrieves relevant passages from a knowledge base and then uses them as context when generating an answer, so that relevant information is easier to find and understand.',
  'Artificial Intelligence / NLP / Generative AI',
  array['Retrieval-Augmented Generation', 'Natural Language Processing', 'Large Language Models', 'Generative AI'],
  'retrieval', 'completed', true, true, 1,
  'This chatbot is an educational information assistant. It does not diagnose medical conditions and is not a substitute for doctors or other healthcare professionals. Generated responses may be incomplete or inaccurate and should be read alongside their original sources. For any personal medical concern, please contact a qualified healthcare professional.',
  array['Documents', 'Document Processing', 'Text Chunking', 'Embedding Generation', 'Vector Database', 'User Query', 'Semantic Retrieval', 'Relevant Context', 'LLM', 'Generated Response'],
  '[
    {"title": "Problem Statement", "body": "Pregnancy-related information is spread across many documents and can be difficult to search and understand quickly. The project explores how a question-answering assistant can make relevant educational information easier to retrieve."},
    {"title": "Motivation", "body": ""},
    {"title": "Objectives", "body": "- Let users ask pregnancy-related questions in natural language.\n- Retrieve the passages most relevant to each question from a knowledge base.\n- Generate answers grounded in the retrieved context rather than in the model alone.\n- Present the assistant clearly as an educational tool, not a medical one."},
    {"title": "RAG Architecture", "body": "The system follows the Retrieval-Augmented Generation pattern. Source documents are processed and split into chunks, each chunk is converted into an embedding and stored in a vector database. When a user asks a question, the query is matched semantically against the stored chunks, the most relevant ones are assembled into context, and a large language model generates the response from that context."},
    {"title": "Knowledge Base", "body": ""},
    {"title": "Document Processing", "body": ""},
    {"title": "Text Chunking", "body": ""},
    {"title": "Embedding Generation", "body": ""},
    {"title": "Vector Database", "body": ""},
    {"title": "Semantic Retrieval", "body": ""},
    {"title": "Context Construction", "body": ""},
    {"title": "LLM Response Generation", "body": ""},
    {"title": "Backend API", "body": ""},
    {"title": "Chatbot Interface", "body": ""},
    {"title": "Challenges", "body": ""},
    {"title": "Future Improvements", "body": ""}
  ]'::jsonb
),
(
  'Sentiment Analysis Using NLP',
  'sentiment-analysis-using-nlp',
  'An NLP-based machine learning project focused on analyzing textual data and identifying the sentiment expressed in text.',
  'This project applies Natural Language Processing and machine learning to textual data, with the goal of identifying the sentiment expressed in a piece of text.',
  'Natural Language Processing / Machine Learning',
  array['Python', 'Natural Language Processing', 'Machine Learning'],
  'tokens', 'completed', true, true, 2,
  null,
  '{}',
  '[
    {"title": "Problem Statement", "body": "Written text carries opinions and emotions that are difficult to review manually at scale. This project looks at how the sentiment expressed in text can be identified automatically."},
    {"title": "Objective", "body": "To build a machine learning workflow that takes text as input and identifies the sentiment it expresses."},
    {"title": "Methodology", "body": ""},
    {"title": "Text Preprocessing", "body": ""},
    {"title": "Model Implementation", "body": ""},
    {"title": "Evaluation Methodology", "body": ""},
    {"title": "Results and Findings", "body": ""},
    {"title": "Challenges", "body": ""},
    {"title": "Future Improvements", "body": ""}
  ]'::jsonb
);