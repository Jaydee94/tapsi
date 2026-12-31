{{- define "tapsi.fullname" -}}
{{- if contains .Chart.Name .Release.Name }}
{{- .Release.Name | trunc 63 | trimSuffix "-" }}
{{- else }}
{{- printf "%s-%s" .Release.Name .Chart.Name | trunc 63 | trimSuffix "-" }}
{{- end }}
{{- end }}

{{- define "tapsi.postgresName" -}}
{{- printf "%s-postgres" (include "tapsi.fullname" . | trunc 54 | trimSuffix "-") }}
{{- end }}

{{- define "tapsi.postgresSelectorLabels" -}}
app.kubernetes.io/name: {{ .Chart.Name }}-postgres
app.kubernetes.io/instance: {{ .Release.Name }}
{{- end }}

{{- define "tapsi.postgresPassword" -}}
valueFrom:
  secretKeyRef:
    name: {{ required "postgres.existingSecret fehlt (Secret mit dem Schlüssel password)" .Values.postgres.existingSecret }}
    key: password
{{- end }}

{{- define "tapsi.selectorLabels" -}}
app.kubernetes.io/name: {{ .Chart.Name }}
app.kubernetes.io/instance: {{ .Release.Name }}
{{- end }}

{{- define "tapsi.labels" -}}
helm.sh/chart: {{ printf "%s-%s" .Chart.Name .Chart.Version }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
app.kubernetes.io/version: {{ .Chart.AppVersion | quote }}
{{- end }}
