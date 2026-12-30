FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -B -ntp dependency:go-offline
COPY src src
RUN mvn -B -ntp package -DskipTests && java -Djarmode=tools -jar target/*.jar extract --destination out && mv out/*.jar out/app.jar

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/out .
ENV SPRING_PROFILES_ACTIVE=prod
# TieredStopAtLevel=1: inicia mais rápido, o que importa porque a API dorme sem visitas.
CMD ["java", "-XX:TieredStopAtLevel=1", "-XX:MaxRAMPercentage=60", "-jar", "app.jar"]
