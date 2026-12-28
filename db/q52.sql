set pages 0 lines 200 feedback off heading off
select directory_name, directory_path from all_directories where directory_name='APHARMA_DIR';
select object_name, object_type from all_objects where owner='APHARMA' and object_name like 'EXP%';
