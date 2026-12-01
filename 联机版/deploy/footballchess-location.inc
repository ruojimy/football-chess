location = /football { return 301 /football/; }
location ^~ /football/download/ {
    alias /opt/footballchess/current/download/;
    limit_conn footballchess_downloads 2;
    limit_rate 80k;
    add_header X-Content-Type-Options nosniff;
    default_type application/octet-stream;
}
location ^~ /football/ {
    proxy_pass http://127.0.0.1:5187/;
    proxy_set_header Host $http_host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_read_timeout 35s;
    client_max_body_size 8k;
}
