# 더봄링크 홈페이지 프론트(정적 사이트)를 Nginx로 서빙한다.
# 빌드 단계가 없는 순수 HTML/CSS/JS라서 파일만 복사하면 된다.
FROM nginx:stable-alpine

# 기본 설정을 지우고 이 사이트용 설정만 사용
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx/site.conf /etc/nginx/conf.d/site.conf

# 사이트 파일만 복사 (개발용 설정, 깃 이력 등은 .dockerignore에서 제외)
COPY *.html /usr/share/nginx/html/
COPY assets /usr/share/nginx/html/assets

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1/healthz || exit 1
