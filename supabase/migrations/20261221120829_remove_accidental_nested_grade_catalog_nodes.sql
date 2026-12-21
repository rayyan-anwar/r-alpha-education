delete from public.education_catalog_nodes nested
where nested.node_type='grade'
and exists (
  select 1 from public.education_catalog_nodes parent
  where parent.id=nested.parent_id and parent.node_type='grade'
);
