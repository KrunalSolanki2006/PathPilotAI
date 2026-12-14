import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Badge, Button, Card } from '../../components/ui';

export function ModulePlaceholderPage({ icon: Icon, title, description, stageLabel }) {
  return (
    <Card className="p-8 max-w-2xl space-y-4">
      <div className="w-12 h-12 rounded-2xl bg-[#2555E8]/10 text-[#2555E8] flex items-center justify-center">
        <Icon className="w-6 h-6" />
      </div>
      <Badge variant="yellow">{stageLabel}</Badge>
      <h1 className="text-2xl font-extrabold text-[#172554]">{title}</h1>
      <p className="text-sm text-[#64748B] leading-relaxed">{description}</p>
      <div className="pt-2 flex flex-wrap gap-3">
        <Link to="/app/profile">
          <Button variant="primary" size="sm">
            Update My Profile
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
        <Link to="/app/learning">
          <Button variant="secondary" size="sm">
            Explore CS Learning Hub
          </Button>
        </Link>
      </div>
    </Card>
  );
}
