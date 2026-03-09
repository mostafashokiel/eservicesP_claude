FROM eclipse-temurin:17-jre-alpine

RUN addgroup -S eservices && adduser -S eservices -G eservices

WORKDIR /app

COPY target/*.jar app.jar

RUN chown -R eservices:eservices /app

USER eservices

EXPOSE 8080

ENV JAVA_OPTS="-XX:MaxRAMPercentage=75.0 -XX:+UseG1GC -XX:+ExitOnOutOfMemoryError -Djava.security.egd=file:/dev/./urandom"

ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar /app/app.jar"]
