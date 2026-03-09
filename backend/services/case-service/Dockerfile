FROM eclipse-temurin:17-jre

RUN groupadd -r eservices && useradd -r -g eservices eservices

WORKDIR /app

COPY target/*.jar app.jar

RUN chown -R eservices:eservices /app

USER eservices

EXPOSE 8083

ENV JAVA_OPTS="-XX:MaxRAMPercentage=75.0 -XX:+UseG1GC -XX:+ExitOnOutOfMemoryError"

ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar /app/app.jar"]
