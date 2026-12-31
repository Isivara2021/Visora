$ErrorActionPreference='Stop'
$dir=Join-Path $env:TEMP ('visora-'+[guid]::NewGuid())
$env:PGPASSWORD=[guid]::NewGuid().ToString()
$pw="$dir.txt"
Set-Content -LiteralPath $pw -Value $env:PGPASSWORD -Encoding ascii
try {
initdb -U visora -D $dir --auth=scram-sha-256 --pwfile=$pw -E UTF8 --locale=C
if($LASTEXITCODE){throw 'init failed'}
pg_ctl -D $dir -l "$dir.log" -o "-p 55739 -h 127.0.0.1" -w start
if($LASTEXITCODE){throw 'start failed'}
try {
psql -X -h 127.0.0.1 -p 55739 -U visora -d postgres -f tests/policies.sql
if($LASTEXITCODE){throw 'policy test failed'}
} finally {pg_ctl -D $dir -w stop}
} finally {Remove-Item -LiteralPath $pw;Remove-Item Env:PGPASSWORD}
