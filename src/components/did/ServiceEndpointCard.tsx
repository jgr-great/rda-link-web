/**
 * Service Endpoint Card Component
 */

import type { ServiceEndpoint } from "@/types";

interface ServiceEndpointCardProps {
  service: ServiceEndpoint;
}

export function ServiceEndpointCard({ service }: ServiceEndpointCardProps) {
  const serviceId = service.id.split("#")[1] || service.id;

  return (
    <div className="p-4 bg-slate-50 rounded-lg">
      <div className="flex items-center justify-between mb-2">
        <span className="font-medium text-slate-900">{serviceId}</span>
        <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded">
          {service.type}
        </span>
      </div>
      <div className="text-sm text-slate-500">
        {typeof service.serviceEndpoint === "string" ? (
          <span className="break-all">{service.serviceEndpoint}</span>
        ) : (
          <div className="space-y-1">
            {service.serviceEndpoint.internal && (
              <div>
                <span className="text-slate-400">内部:</span>{" "}
                {service.serviceEndpoint.internal}
              </div>
            )}
            {service.serviceEndpoint.external && (
              <div>
                <span className="text-slate-400">外部:</span>{" "}
                {service.serviceEndpoint.external}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Service Endpoint List
 */
interface ServiceEndpointListProps {
  services: ServiceEndpoint[];
}

export function ServiceEndpointList({ services }: ServiceEndpointListProps) {
  if (!services || services.length === 0) {
    return <div className="text-slate-500 text-sm">无服务端点</div>;
  }

  return (
    <div className="space-y-4">
      {services.map((svc) => (
        <ServiceEndpointCard key={svc.id} service={svc} />
      ))}
    </div>
  );
}
