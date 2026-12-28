#!/usr/bin/env bash
# Run a SQL/PLSQL script via SQL*Plus.
# Usage: ./sql.sh <user[/pass]> <script.sql> [extra sqlplus args]
#   ./sql.sh / script.sql          -> SYSDBA OS auth
#   ./sql.sh APHARMA/apharma s.sql -> app schema
export MSYS_NO_PATHCONV=1 MSYS2_ARG_CONV_EXCL='*'
SQLPLUS="C:/Users/Atik/Music/ORCL/WINDOWS.X64_193000_db_home/bin/sqlplus.exe"
CRED="$1"; shift
SCRIPT="$1"; shift
if [ "$CRED" = "/" ]; then
  exec "$SQLPLUS" -S "/ as sysdba" @"$SCRIPT" "$@"
else
  exec "$SQLPLUS" -S "$CRED@localhost:1521/orcl" @"$SCRIPT" "$@"
fi
